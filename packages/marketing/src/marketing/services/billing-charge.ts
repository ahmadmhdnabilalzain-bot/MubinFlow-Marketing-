// The one path that takes money from a card: a plan approval and a
// top-up both go through it. The record that puts money in force is
// stored only after the provider says yes.
import {
  MarketingCharge, type MarketingSigner,
} from "@payroll/contract";
import { marketingMoneyToFils } from "@payroll/engine/marketing";
import { marketingOk } from "../ports";
import { marketingAuditNow, marketingKeyedId } from "./common";
import { marketingInvoiceAmounts } from "./billing-invoice";
import {
  marketingBillingRefuse, marketingTellOperator,
  type MarketingBillingAnswer, type MarketingBillingEnv,
} from "./billing-types";

/** What one charge is for, and the record that rides with it. */
export type MarketingTake = {
  client: string; signer: MarketingSigner; cardRef: string;
  /** The id of the approval or top-up; the key is made from it. */
  id: string; collection: "plan-approval" | "top-up";
  amount: string; part: object;
  /** The record that goes in force with the charge, given its id. */
  record: (chargeId: string) => object;
};

type Env = MarketingBillingEnv;

async function ask(e: Env, t: MarketingTake, chargeId: string) {
  const r = await e.ports.payments.charge(e.cap, t.client, {
    idempotencyKey: `${t.collection}-${t.id}`, cardRef: t.cardRef,
    amount: t.amount });
  if (r.ok) return r;
  await e.ports.notify.put(t.client, { to: { kind: "user",
    userId: t.signer.userId }, kind: "charge-failed", refersTo: [t.id] });
  const code = r.code === "declined" || r.code === "timeout"
    ? r.code : "payment-failed";
  await marketingAuditNow(e.ports, t.client,
    { kind: "signer", signer: t.signer }, "charge", [chargeId, t.id]);
  return marketingBillingRefuse(code, r.message);
}

async function invoiceFor(e: Env, client: string, amount: string) {
  const [day, list, s] = await Promise.all([e.ports.clock.localDate(),
    e.ports.store.list(client, "charge"), e.settings()]);
  if (!day.ok || !list.ok) return null;
  const amounts = marketingInvoiceAmounts(amount, s.tax);
  if (!amounts) return null;
  const seq = String(list.records.length + 1).padStart(4, "0");
  return { number: `INV-${day.date.slice(0, 4)}-${seq}`,
    issuedOn: day.date, ...amounts };
}

/** Charges once for an id and puts the record in force; says whether
 * it was already so. */
export async function marketingTake(e: Env, t: MarketingTake):
  Promise<MarketingBillingAnswer<{ charge: MarketingCharge;
    already: boolean }>> {
  const chargeId = marketingKeyedId(t.client, "charge", t.id);
  const held = await e.ports.store.get(t.client, "charge", chargeId);
  if (held.ok) return marketingOk({ charge: held.record, already: true });
  const got = await ask(e, t, chargeId);
  if (!got.ok) return got;
  const pc = got.charge;
  if (pc.state !== "succeeded") {
    return marketingBillingRefuse("charge-pending", "not yet paid");
  }
  if (marketingMoneyToFils(pc.amount) !== marketingMoneyToFils(t.amount)) {
    await marketingTellOperator(e.ports, t.client, "amount-mismatch",
      [chargeId]);
    return marketingBillingRefuse("amount-mismatch",
      "the provider took another amount");
  }
  return settle(e, t, chargeId, pc);
}

async function settle(e: Env, t: MarketingTake, chargeId: string,
  pc: { providerRef: string; at: string }) {
  const invoice = await invoiceFor(e, t.client, t.amount);
  const parsed = MarketingCharge.safeParse({ id: chargeId,
    client: t.client, providerRef: pc.providerRef, amount: t.amount,
    state: "succeeded", for: t.part, invoice, chargedAt: pc.at });
  if (!invoice || !parsed.success) {
    await marketingTellOperator(e.ports, t.client, "charge-unrecorded",
      [chargeId]);
    return marketingBillingRefuse("store-failed", "cannot record it");
  }
  const tx = await e.ports.store.transaction(t.client, async (s) => {
    const a = await s.create(t.client, t.collection, t.record(chargeId));
    if (!a.ok) return a;
    return s.create(t.client, "charge", parsed.data);
  });
  if (!tx.ok) return afterRefused(e, t, tx, chargeId);
  const fin = await e.ports.finance.record(t.client,
    { kind: "charge", charge: parsed.data });
  if (!fin.ok) {
    await marketingTellOperator(e.ports, t.client, "finance-failed",
      [chargeId]);
  }
  await marketingAuditNow(e.ports, t.client,
    { kind: "signer", signer: t.signer }, "charge", [chargeId, t.id]);
  await e.ports.notify.put(t.client, { to: { kind: "user",
    userId: t.signer.userId }, kind: `${t.collection}-charged`,
  refersTo: [chargeId] });
  return marketingOk({ charge: parsed.data, already: false });
}

async function afterRefused(e: Env, t: MarketingTake,
  tx: { code: string; message: string }, chargeId: string) {
  if (tx.code === "exists") {
    const held = await e.ports.store.get(t.client, "charge", chargeId);
    if (held.ok) return marketingOk({ charge: held.record, already: true });
  }
  await marketingTellOperator(e.ports, t.client, "charge-unrecorded",
    [chargeId]);
  return marketingBillingRefuse("store-failed", tx.message);
}
