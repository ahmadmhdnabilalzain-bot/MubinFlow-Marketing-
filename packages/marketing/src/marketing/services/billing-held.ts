// A payment a talk held: the client's yes and card reference are kept, so
// the client is not asked twice, and it is taken once the talk is
// confirmed. It goes through `marketingTake`, whose claim in the Store
// charges once however often it is tried.
import {
  MarketingArtifactId, MarketingClientId, MarketingId, MarketingPeriod,
  MarketingPeriodBudget, MarketingSigner, MarketingStandingReleaseRecordId,
  Timestamp,
} from "@payroll/contract";
import { z } from "zod";
import { marketingOk } from "../ports";
import { marketingTellUser } from "./common";
import { marketingDocumentHash } from "./plan-shown";
import {
  marketingBillingRefuse, type MarketingBillingAnswer,
  type MarketingBillingEnv,
} from "./billing-types";

/** The yes of a payment not yet taken. Key: the approval or top-up id. */
export const MarketingHeldPayment = z.strictObject({
  client: MarketingClientId, id: MarketingId, period: MarketingPeriod,
  signer: MarketingSigner, at: Timestamp,
  cardRef: z.string().regex(/^[A-Za-z][A-Za-z0-9_-]{3,79}$/),
  amount: z.string(),
  plan: z.strictObject({
    budgets: MarketingPeriodBudget.shape.budgets,
    documents: z.array(z.strictObject({ artifact: MarketingArtifactId,
      version: z.number().int().min(1) })),
    standingReleases: z.array(MarketingStandingReleaseRecordId),
  }).optional(),
  /** Set once it needs no more tries. */
  done: z.enum(["paid", "declined", "changed"]).optional(),
});
export type MarketingHeldPayment = z.infer<typeof MarketingHeldPayment>;

/** Keeps the yes, the latest one standing. */
export async function marketingKeepYes(e: MarketingBillingEnv,
  i: { client: string; id: string; period: string; cardRef: string },
  w: { signer: MarketingHeldPayment["signer"]; now: string },
  amount: string, plan?: MarketingHeldPayment["plan"]):
  Promise<MarketingBillingAnswer<object>> {
  const rec = MarketingHeldPayment.safeParse({ client: i.client, id: i.id,
    period: i.period, signer: w.signer, at: w.now, cardRef: i.cardRef,
    amount, ...(plan ? { plan } : {}) });
  if (!rec.success) {
    return marketingBillingRefuse("bad-input", "the payment is not whole");
  }
  const tx = await e.ports.store.transaction(i.client, async (s) => {
    const cur = await s.get(i.client, "held-payment", i.id);
    return cur.ok
      ? s.replace(i.client, "held-payment", rec.data, cur.version)
      : s.create(i.client, "held-payment", rec.data);
  });
  return tx.ok ? marketingOk()
    : marketingBillingRefuse("store-failed", tx.message);
}

/** A yes counts for what was shown: a newer version, or other content,
 * needs a new one. */
async function stale(e: MarketingBillingEnv, h: MarketingHeldPayment):
  Promise<boolean> {
  if (!h.plan) return false;
  const budget = await e.ports.store.get(h.client, "period-budget",
    h.period);
  if (!budget.ok || JSON.stringify(budget.record.budgets)
    !== JSON.stringify(h.plan.budgets)) return true;
  const shown = await e.ports.store.get(h.client, "plan-shown", h.id);
  const docs = await e.ports.store.list(h.client, "document",
    (d) => d.envelope.status !== "superseded");
  if (!docs.ok) return true;
  return h.plan.documents.some((d) => {
    const newest = docs.records.map((r) => r.record)
      .filter((x) => x.envelope.artifact === d.artifact)
      .sort((a, b) => b.envelope.version - a.envelope.version)[0];
    const hash = shown.ok ? shown.record.documents.find(
      (x) => x.artifact === d.artifact)?.hash : undefined;
    return newest?.envelope.version !== d.version
      || (hash !== undefined && marketingDocumentHash(newest) !== hash);
  });
}

/** What a payment taken sets going; false to try again. */
export type MarketingOnPaid = (h: MarketingHeldPayment) =>
  Promise<boolean>;

const OVER = ["declined", "period-already-charged", "amount-mismatch"];

/** Tries every kept payment of a client; answers those taken now. */
export async function marketingPayHeld(e: MarketingBillingEnv,
  client: string, take: (h: MarketingHeldPayment) =>
  Promise<MarketingBillingAnswer<object>>,
  onPaid: MarketingOnPaid = async () => true):
  Promise<MarketingBillingAnswer<{ paid: string[] }>> {
  const l = await e.ports.store.list(client, "held-payment",
    (h) => h.done === undefined);
  if (!l.ok) return marketingBillingRefuse("store-failed", "cannot read");
  const paid: string[] = [];
  for (const { record: h, version } of l.records) {
    let done: MarketingHeldPayment["done"];
    if (await stale(e, h)) {
      done = "changed";
      await marketingTellUser(e.ports, client, h.signer, "failure-notice",
        ["charge-failed", h.id]);
    } else {
      const r = await take(h);
      // left to be tried again until what follows the charge is done
      if (r.ok) done = await onPaid(h) ? "paid" : undefined;
      else if (OVER.includes(r.code)) done = "declined";
    }
    if (done === undefined) continue;
    const put = await e.ports.store.replace(client, "held-payment",
      { ...h, done }, version);
    if (done === "paid" && put.ok) paid.push(h.id);
  }
  return marketingOk({ paid });
}
