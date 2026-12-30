// A payment a talk held: the client's yes and card reference are kept, so
// the client is not asked twice, and it is taken once the talk is
// confirmed. It goes through `marketingTake`, whose claim in the Store
// charges once however often it is tried.
import {
  MarketingClientId, MarketingId, MarketingPeriod, MarketingSigner,
  Timestamp,
} from "@payroll/contract";
import { z } from "zod";
import { marketingOk, type MarketingStoreOps } from "../ports";
import { marketingTellUser } from "./common";
import {
  marketingApprovalOf, marketingBillingRefuse, type MarketingBillingAnswer,
  type MarketingBillingEnv,
} from "./billing-types";

/** The yes of a top-up not yet taken. Key: the top-up id. */
export const MarketingHeldPayment = z.strictObject({
  client: MarketingClientId, id: MarketingId, period: MarketingPeriod,
  signer: MarketingSigner, at: Timestamp,
  cardRef: z.string().regex(/^[A-Za-z][A-Za-z0-9_-]{3,79}$/),
  amount: z.string(),
  /** Set once it needs no more tries. */
  done: z.enum(["paid", "paid-changed", "declined", "changed",
    "withdrawn"]).optional(),
});
export type MarketingHeldPayment = z.infer<typeof MarketingHeldPayment>;

/** Keeps the yes, the latest one standing. */
export async function marketingKeepYes(e: MarketingBillingEnv,
  i: { client: string; id: string; period: string; cardRef: string },
  w: { signer: MarketingHeldPayment["signer"]; now: string },
  amount: string):
  Promise<MarketingBillingAnswer<object>> {
  const rec = MarketingHeldPayment.safeParse({ client: i.client, id: i.id,
    period: i.period, signer: w.signer, at: w.now, cardRef: i.cardRef,
    amount });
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

type Reads = Pick<MarketingStoreOps, "get" | "list">;

/** Whether the yes still counts: not taken back, and the same amount
 * and period. */
export async function marketingYesStands(s: Reads,
  h: MarketingHeldPayment): Promise<boolean> {
  const own = await s.get(h.client, "held-payment", h.id);
  if (own.ok && own.record.done === "withdrawn") return false;
  const up = await s.get(h.client, "top-up", h.id);
  return up.ok && up.record.amount === h.amount
    && up.record.period === h.period;
}

/** Whether money was asked for, or taken, under this yes. */
async function asked(s: Reads, client: string, id: string) {
  const l = await s.list(client, "charge", (c) => c.state !== "failed"
    && marketingApprovalOf(c) === id);
  return !l.ok || l.records.length > 0;
}

/** Takes a yes back before its money is asked for; after that it is the
 * Account Manager's matter. */
export async function marketingWithdrawYes(e: MarketingBillingEnv,
  client: string, id: string): Promise<MarketingBillingAnswer<object>> {
  const tx = await e.ports.store.transaction(client, async (s) => {
    const cur = await s.get(client, "held-payment", id);
    if (!cur.ok) return cur;
    if (cur.record.done !== undefined || await asked(s, client, id)) {
      return { ok: false as const, code: "charge-pending",
        message: "the money is already asked for: your account manager "
          + "settles it" };
    }
    return s.replace(client, "held-payment",
      { ...cur.record, done: "withdrawn" }, cur.version);
  });
  return tx.ok ? marketingOk() : marketingBillingRefuse(
    tx.code === "charge-pending" || tx.code === "not-found"
      ? tx.code : "store-failed", tx.message);
}

/** What a payment taken sets going; false to try again. */
export type MarketingOnPaid = (h: MarketingHeldPayment) =>
  Promise<boolean>;

/** How billing settles, takes and follows a kept payment. */
export type MarketingPayRoads = {
  settle: (h: MarketingHeldPayment) => Promise<"paid" | "wait" | "none">;
  take: (h: MarketingHeldPayment,
    still: (tx: MarketingStoreOps) => Promise<boolean>) =>
  Promise<MarketingBillingAnswer<object>>;
  onPaid?: MarketingOnPaid | undefined;
};

const OVER = ["declined", "period-already-charged", "amount-mismatch"];

/** One kept payment: what became of it, or nothing yet. */
async function one(e: MarketingBillingEnv, h: MarketingHeldPayment,
  r: MarketingPayRoads): Promise<MarketingHeldPayment["done"]> {
  // what the provider already has is settled first, whatever changed
  const had = await r.settle(h);
  if (had === "wait") return undefined;
  const follow = async () => r.onPaid ? r.onPaid(h) : true;
  if (had === "paid") {
    if (!await marketingYesStands(e.ports.store, h)) return "paid-changed";
    return await follow() ? "paid" : undefined;
  }
  const got = await r.take(h, (tx) => marketingYesStands(tx, h));
  // left to be tried again until what follows the charge is done
  if (got.ok) return await follow() ? "paid" : undefined;
  if (got.code === "yes-stale") {
    await marketingTellUser(e.ports, h.client, h.signer, "failure-notice",
      ["charge-failed", h.id]);
    return "changed";
  }
  return OVER.includes(got.code) ? "declined" : undefined;
}

/** Tries every kept payment of a client; answers those taken now. */
export async function marketingPayHeld(e: MarketingBillingEnv,
  client: string, roads: MarketingPayRoads):
  Promise<MarketingBillingAnswer<{ paid: string[] }>> {
  const l = await e.ports.store.list(client, "held-payment",
    (h) => h.done === undefined);
  if (!l.ok) return marketingBillingRefuse("store-failed", "cannot read");
  const paid: string[] = [];
  for (const { record: h, version } of l.records) {
    const done = await one(e, h, roads);
    if (done === undefined) continue;
    const put = await e.ports.store.replace(client, "held-payment",
      { ...h, done }, version);
    if (done === "paid" && put.ok) paid.push(h.id);
  }
  return marketingOk({ paid });
}
