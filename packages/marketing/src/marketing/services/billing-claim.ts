// A claim found pending is settled by what the provider says of it,
// asked by the claim's own key: a charge that succeeded is recorded; a
// claim the provider knows nothing of is given up once it is old enough
// (and the next attempt goes on); a younger one is still in progress.
// The answer is applied inside the client's lock, and only to a claim
// that is still pending there.
import { MarketingCharge } from "@payroll/contract";
import { marketingClaimAbandoned } from "@payroll/engine/marketing";
import {
  marketingOk, type MarketingAnswer, type MarketingStoreOps,
} from "../ports";
import { marketingNow, marketingTellOperator } from "./common";
import { marketingInvoiceFor } from "./billing-invoice";
import { marketingBindSavedPlan } from "./billing-plan-bind";
import {
  marketingApprovalOf, type MarketingBillingEnv,
} from "./billing-types";

/** The default age, in minutes, at which an unknown claim is given up. */
export const MARKETING_CLAIM_MINUTES = 5;

/** What settling a claim came to. */
export type MarketingClaimOutcome =
  | { kind: "paid"; charge: MarketingCharge; recorded: boolean }
  | { kind: "next" } | { kind: "wait" };

/** Whose approval the claim is, and what puts it in force. */
export type MarketingClaimOwner = {
  client: string; approval: string;
  bind: (tx: MarketingStoreOps, chargeId: string, state?: string) =>
  Promise<MarketingAnswer<object, string>>;
};

async function apply(e: MarketingBillingEnv, o: MarketingClaimOwner,
  held: MarketingCharge, change: Partial<MarketingCharge>,
  bindIt: boolean): Promise<MarketingCharge | null> {
  let out: MarketingCharge | null = null;
  const tx = await e.ports.store.transaction(o.client, async (s):
  Promise<MarketingAnswer<object, string>> => {
    const cur = await s.get(o.client, "charge", held.id);
    if (!cur.ok) return cur;
    if (cur.record.state !== "pending") return marketingOk();
    const next = MarketingCharge.parse({ ...cur.record, ...change });
    // the saved approval wins: whoever settles, its plan is in force
    const saved = change.state === "succeeded"
      ? marketingBindSavedPlan(s, o.client, next) : null;
    if (saved || bindIt) {
      const b = await (saved ?? o.bind(s, held.id, change.state));
      if (!b.ok && b.code !== "exists") return b;
    }
    const w = await s.replace(o.client, "charge", next, cur.version);
    if (w.ok) out = next;
    return w;
  });
  return tx.ok ? out : null;
}

async function pay(e: MarketingBillingEnv, o: MarketingClaimOwner,
  held: MarketingCharge, ref: { providerRef: string; at: string }):
  Promise<MarketingClaimOutcome> {
  const [day, s] = await Promise.all([e.ports.clock.localDate(),
    e.settings()]);
  const issued = day.ok ? await e.ports.store.issueInvoiceNumber(e.cap, {
    issuer: s.operatorClient, year: Number(day.date.slice(0, 4)),
    client: o.client, charge: held.id }) : null;
  if (!day.ok || !issued || !issued.ok) return { kind: "wait" };
  const invoice = marketingInvoiceFor({ issued: issued.invoiceNumber,
    gross: held.amount, date: day.date, tax: s.tax });
  const own = marketingApprovalOf(held) === o.approval;
  const done = invoice ? await apply(e, o, held, { state: "succeeded",
    providerRef: ref.providerRef, chargedAt: ref.at, invoice }, own)
    : null;
  if (done) return { kind: "paid", charge: done, recorded: true };
  const now = await e.ports.store.get(o.client, "charge", held.id);
  return now.ok && now.record.state === "succeeded"
    ? { kind: "paid", charge: now.record, recorded: false }
    : { kind: "wait" };
}

/** Settles a pending claim by asking the provider under its key. */
export async function marketingResolveClaim(
  e: MarketingBillingEnv, o: MarketingClaimOwner, held: MarketingCharge,
  minutes: number,
): Promise<MarketingClaimOutcome> {
  const r = await e.ports.payments.readByKey(o.client, held.id);
  if (r.ok) {
    const c = r.charge;
    if (c.state === "succeeded") {
      return pay(e, o, held, { providerRef: c.providerRef, at: c.at });
    }
    if (c.state === "pending") {
      await apply(e, o, held, { providerRef: c.providerRef }, false);
      return { kind: "wait" };
    }
    await apply(e, o, held, { state: "failed" }, false);
    return { kind: "next" };
  }
  if (r.code !== "not-found") {
    await marketingTellOperator(e.ports, o.client,
      ["claim-unreadable", held.id], `claim-unreadable-${held.id}`);
    return { kind: "wait" };
  }
  const now = await marketingNow(e.ports);
  if (!now.ok || !marketingClaimAbandoned({ claimedAt: held.chargedAt,
    now: now.instant, minutes })) return { kind: "wait" };
  const closed = await apply(e, o, held, { state: "failed" }, false);
  return closed ? { kind: "next" } : { kind: "wait" };
}
