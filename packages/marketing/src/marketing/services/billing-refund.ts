// A refund: the operator's alone, never above what is left of the
// charge. A charge keeps a list of refunds; it is refunded only when
// they add up to it.
import {
  MarketingCharge, type MarketingSigner,
} from "@payroll/contract";
import { marketingRefundRoom } from "@payroll/engine/marketing";
import { marketingOk } from "../ports";
import {
  marketingAuditNow, marketingDoor, marketingKeyedId, marketingNow,
  marketingTellOperator,
} from "./common";
import { MarketingRefundIn } from "./input";
import {
  marketingBillingRefuse, type MarketingBillingAnswer,
  type MarketingBillingEnv,
} from "./billing-types";

type In = ReturnType<typeof MarketingRefundIn.parse>;
type Env = MarketingBillingEnv;
type Out = MarketingBillingAnswer<{ charge: MarketingCharge }>;

/** Refunds a charge, for the operator, with a reason and a credit note. */
export async function marketingRefundCharge(e: Env, input: unknown):
  Promise<Out> {
  const d = marketingDoor(MarketingRefundIn, input);
  if (!d.ok) return d;
  const i = d.value;
  const who = await e.ports.identity.require(i.session, i.client,
    ["operator"]);
  if (!who.ok) return marketingBillingRefuse(who.code, who.message);
  const held = await e.ports.store.get(i.client, "charge", i.charge);
  if (!held.ok) return marketingBillingRefuse("not-found", "no such charge");
  const ch = held.record;
  if (ch.state !== "succeeded") {
    return marketingBillingRefuse("not-refundable", "not a paid charge");
  }
  const seen = await e.ports.payments.readCharge(i.client, ch.providerRef);
  const room = marketingRefundRoom({ amount: ch.amount,
    refunds: ch.refunds.map((r) => r.amount), ask: i.amount,
    ...(seen.ok ? { providerRefunded: seen.charge.refundedAmount } : {}) });
  if (!room.ok) {
    return marketingBillingRefuse("not-refundable", room.message);
  }
  const gap = room.unrecorded !== "0.00";
  if (gap && room.unrecorded !== i.amount) {
    return marketingBillingRefuse("half-recorded", "a refund of "
      + `${room.unrecorded} was made at the provider and is not yet `
      + "recorded; ask for that amount to complete it");
  }
  if (!room.fits) {
    return marketingBillingRefuse("above-charge",
      "above what is left of the charge");
  }
  return refundAndKeep(e, i, held, room.full, gap, who.signer);
}

async function refundAndKeep(
  e: Env, i: In, held: { record: MarketingCharge; version: number },
  full: boolean, gap: boolean, signer: MarketingSigner,
): Promise<Out> {
  const now = await marketingNow(e.ports);
  if (!now.ok) return marketingBillingRefuse("no-clock", now.message);
  const ch = held.record;
  const next = MarketingCharge.safeParse({ ...ch,
    state: full ? "refunded" : "succeeded",
    refunds: [...ch.refunds, { amount: i.amount, at: now.instant,
      by: signer, reason: i.reason, creditNote: i.creditNote }] });
  if (!next.success) {
    return marketingBillingRefuse("bad-input", "reason or credit note");
  }
  if (!gap) {
    const r = await e.ports.payments.refund(e.cap, i.client, {
      idempotencyKey: marketingKeyedId("refund", ch.id,
        String(ch.refunds.length), i.amount),
      providerRef: ch.providerRef, amount: i.amount });
    if (!r.ok) {
      const code = r.code === "timeout" ? "timeout" : "payment-failed";
      return marketingBillingRefuse(code, r.message);
    }
  }
  return keep(e, i, held.version, next.data, signer);
}

async function keep(e: Env, i: In, version: number, next: MarketingCharge,
  signer: MarketingSigner): Promise<Out> {
  const w = await e.ports.store.replace(i.client, "charge", next, version);
  if (!w.ok) {
    await marketingTellOperator(e.ports, i.client,
      ["refund-unrecorded", i.charge]);
    return marketingBillingRefuse("store-failed", w.message);
  }
  await refundOrder(e, i.client, next);
  await e.ports.finance.record(i.client, { kind: "charge", charge: next });
  await marketingAuditNow(e.ports, i.client, { kind: "signer", signer },
    "charge", [i.charge]);
  return marketingOk({ charge: next });
}

/** A full refund of a service order's own charge marks it refunded:
 * the operator's act, kept with the work done (never a cancellation
 * by the client). A change order's refund leaves the order as it is. */
async function refundOrder(e: Env, client: string, c: MarketingCharge) {
  if (c.for.kind !== "service" || c.for.change || c.state !== "refunded") {
    return;
  }
  const orderId = c.for.order;
  const tx = await e.ports.store.transaction(client, async (s) => {
    const o = await s.get(client, "service-order", orderId);
    if (!o.ok) return o;
    return s.replace(client, "service-order",
      { ...o.record, state: "refunded" }, o.version);
  });
  if (!tx.ok) {
    await marketingTellOperator(e.ports, client,
      ["order-refund-unrecorded", orderId]);
  }
}
