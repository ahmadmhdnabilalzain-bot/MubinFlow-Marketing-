// A refund: the operator's alone, never above the charge.
import {
  MarketingCharge, MarketingPositiveMoney, type MarketingSigner,
} from "@payroll/contract";
import { marketingMoneyToFils } from "@payroll/engine/marketing";
import { marketingOk } from "../ports";
import { marketingAuditNow, marketingNow } from "./common";
import {
  marketingBillingRefuse, marketingTellOperator,
  type MarketingBillingAnswer, type MarketingBillingEnv,
} from "./billing-types";

/** What the operator asks to give back. */
export type MarketingRefundInput = {
  session: string; client: string; charge: string; amount: string;
  reason: string; creditNote: string;
};

/** Refunds a charge once, for the operator, with a credit note. */
export async function marketingRefundCharge(
  e: MarketingBillingEnv, i: MarketingRefundInput,
): Promise<MarketingBillingAnswer<{ charge: MarketingCharge }>> {
  const { ports } = e;
  const who = await ports.identity.require(i.session, i.client,
    ["operator"]);
  if (!who.ok) return marketingBillingRefuse(who.code, who.message);
  if (!MarketingPositiveMoney.safeParse(i.amount).success) {
    return marketingBillingRefuse("bad-input", "an amount above zero");
  }
  const held = await ports.store.get(i.client, "charge", i.charge);
  if (!held.ok) return marketingBillingRefuse("not-found", "no such charge");
  const ch = held.record;
  if (ch.state !== "succeeded") {
    return marketingBillingRefuse("not-refundable", "not a paid charge");
  }
  if ((marketingMoneyToFils(i.amount) ?? 0)
    > (marketingMoneyToFils(ch.amount) ?? 0)) {
    return marketingBillingRefuse("above-charge", "above the charge");
  }
  const now = await marketingNow(ports);
  if (!now.ok) return marketingBillingRefuse("no-clock", now.message);
  const next = MarketingCharge.safeParse({ ...ch, state: "refunded",
    refund: { amount: i.amount, at: now.instant, by: who.signer,
      reason: i.reason, creditNote: i.creditNote } });
  if (!next.success) {
    return marketingBillingRefuse("bad-input", "reason or credit note");
  }
  const r = await ports.payments.refund(e.cap, i.client, {
    idempotencyKey: `refund-${ch.id}`, providerRef: ch.providerRef,
    amount: i.amount });
  if (!r.ok) {
    const code = r.code === "timeout" ? "timeout" : "payment-failed";
    return marketingBillingRefuse(code, r.message);
  }
  return keep(e, i, held.version, next.data, who.signer);
}

async function keep(
  e: MarketingBillingEnv, i: MarketingRefundInput, version: number,
  next: MarketingCharge, signer: MarketingSigner,
): Promise<MarketingBillingAnswer<{ charge: MarketingCharge }>> {
  const w = await e.ports.store.replace(i.client, "charge", next, version);
  if (!w.ok) {
    await marketingTellOperator(e.ports, i.client, "refund-unrecorded",
      [i.charge]);
    return marketingBillingRefuse("store-failed", w.message);
  }
  await e.ports.finance.record(i.client, { kind: "charge", charge: next });
  await marketingAuditNow(e.ports, i.client, { kind: "signer", signer },
    "charge", [i.charge]);
  return marketingOk({ charge: next });
}
