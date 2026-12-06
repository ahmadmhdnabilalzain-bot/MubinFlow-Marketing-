// The one path that takes money from a card: a plan approval and a
// top-up both go through it. The plan or top-up is in force only once
// the provider has said yes.
import {
  MarketingCharge, type MarketingSigner,
} from "@payroll/contract";
import { marketingMoneyToFils } from "@payroll/engine/marketing";
import { marketingOk, type MarketingAnswer, type MarketingStoreOps }
  from "../ports";
import {
  marketingAuditNow, marketingTellOperator, marketingTellUser,
} from "./common";
import { marketingInvoiceFor } from "./billing-invoice";
import {
  marketingBillingRefuse, type MarketingBillingAnswer,
  type MarketingBillingEnv,
} from "./billing-types";

/** What one charge is for, and what goes in force with it. */
export type MarketingTake = {
  client: string; signer: MarketingSigner; cardRef: string;
  /** Names the thing charged for: the approval or the top-up. */
  id: string; chargeId: string; key: string; amount: string;
  part: object;
  /** Puts the plan or top-up in force beside its charge. */
  bind: (tx: MarketingStoreOps) =>
  Promise<MarketingAnswer<object, string>>;
  /** What to say if the charge is already there under another approval. */
  otherwise?: () => Promise<MarketingBillingAnswer<{
    charge: MarketingCharge; already: boolean }> | null>;
};

type Env = MarketingBillingEnv;
type Taken = MarketingBillingAnswer<{ charge: MarketingCharge;
  already: boolean }>;

const who = (t: MarketingTake) =>
  ({ kind: "signer", signer: t.signer }) as const;

async function failed(e: Env, t: MarketingTake, code: "declined" |
  "timeout" | "payment-failed", message: string): Promise<Taken> {
  await marketingTellUser(e.ports, t.client, t.signer, "failure-notice",
    ["charge-failed", t.id]);
  await marketingAuditNow(e.ports, t.client, who(t), "charge",
    [t.chargeId, t.id]);
  return marketingBillingRefuse(code, message);
}

/** Charges once for a key and puts the record in force; says whether
 * it was already so. */
export async function marketingTake(e: Env, t: MarketingTake):
  Promise<Taken> {
  const held = await e.ports.store.get(t.client, "charge", t.chargeId);
  if (held.ok) return already(held.record);
  const r = await e.ports.payments.charge(e.cap, t.client, {
    idempotencyKey: t.key, cardRef: t.cardRef, amount: t.amount });
  if (!r.ok) {
    const code = r.code === "declined" || r.code === "timeout"
      ? r.code : "payment-failed";
    return failed(e, t, code, r.message);
  }
  const pc = r.charge;
  if (marketingMoneyToFils(pc.amount) !== marketingMoneyToFils(t.amount)) {
    await marketingTellOperator(e.ports, t.client,
      ["amount-mismatch", t.chargeId]);
    return marketingBillingRefuse("amount-mismatch",
      "the provider took another amount");
  }
  if (pc.state === "pending") return pending(e, t, pc);
  if (pc.state !== "succeeded") {
    return failed(e, t, "declined", "the provider did not take it");
  }
  return settle(e, t, pc);
}

function already(c: MarketingCharge): Taken {
  if (c.state === "pending") {
    return marketingBillingRefuse("charge-pending",
      "the payment is being confirmed");
  }
  if (c.state === "failed") {
    return marketingBillingRefuse("declined",
      "that card was not accepted; try another");
  }
  return marketingOk({ charge: c, already: true });
}

type PC = { providerRef: string; at: string };

async function record(e: Env, t: MarketingTake, pc: PC, state: string) {
  const [day, s] = await Promise.all([e.ports.clock.localDate(),
    e.settings()]);
  const invoice = state === "succeeded" && day.ok
    ? marketingInvoiceFor({ chargeId: t.chargeId, gross: t.amount,
      date: day.date, tax: s.tax }) : null;
  const parsed = MarketingCharge.safeParse({ id: t.chargeId,
    client: t.client, providerRef: pc.providerRef, amount: t.amount,
    state, for: t.part, ...(invoice ? { invoice } : {}),
    chargedAt: pc.at });
  return state === "succeeded" && !invoice ? null
    : parsed.success ? parsed.data : null;
}

async function commit(e: Env, t: MarketingTake, c: MarketingCharge) {
  const tx = await e.ports.store.transaction(t.client, async (s) => {
    const a = await t.bind(s);
    if (!a.ok) return a;
    return s.create(t.client, "charge", c);
  });
  if (tx.ok) return null;
  const held = await e.ports.store.get(t.client, "charge", t.chargeId);
  if (held.ok) {
    const other = t.otherwise ? await t.otherwise() : null;
    return other ?? already(held.record);
  }
  await marketingTellOperator(e.ports, t.client,
    ["charge-unrecorded", t.chargeId]);
  return marketingBillingRefuse("store-failed", tx.message);
}

async function pending(e: Env, t: MarketingTake, pc: PC): Promise<Taken> {
  const c = await record(e, t, pc, "pending");
  if (!c) return marketingBillingRefuse("store-failed", "cannot record it");
  const bad = await commit(e, t, c);
  if (bad) return bad;
  await marketingTellUser(e.ports, t.client, t.signer, "to-read",
    ["charge-confirming", t.chargeId]);
  return marketingBillingRefuse("charge-pending",
    "the payment is being confirmed; nothing is in force yet");
}

async function settle(e: Env, t: MarketingTake, pc: PC): Promise<Taken> {
  const c = await record(e, t, pc, "succeeded");
  if (!c) {
    await marketingTellOperator(e.ports, t.client,
      ["charge-unrecorded", t.chargeId]);
    return marketingBillingRefuse("store-failed", "cannot record it");
  }
  const bad = await commit(e, t, c);
  if (bad) return bad;
  const fin = await e.ports.finance.record(t.client,
    { kind: "charge", charge: c });
  if (!fin.ok) {
    await marketingTellOperator(e.ports, t.client,
      ["finance-failed", t.chargeId]);
  }
  await marketingAuditNow(e.ports, t.client, who(t), "charge",
    [t.chargeId, t.id]);
  await marketingTellUser(e.ports, t.client, t.signer, "to-read",
    ["charged", t.chargeId]);
  return marketingOk({ charge: c, already: false });
}
