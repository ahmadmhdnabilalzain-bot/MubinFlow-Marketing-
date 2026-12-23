// A signed event from the payment provider: verified through the
// port, applied once by its own id (a stored record, written in the
// same transaction as its effect), and never trusted for an amount.
// The stored charge is the truth; a disagreement is a notice.
import { MarketingCharge, MarketingPaymentEventKind }
  from "@payroll/contract";
import {
  marketingEventEffect, marketingMoneyToFils, type MarketingEventEffect,
  type MarketingEventKind,
} from "@payroll/engine/marketing";
import {
  marketingOk, type MarketingAnswer, type MarketingStoreOps,
} from "../ports";
import {
  marketingAuditNow, marketingDoor, marketingNow, marketingTellOperator,
  marketingTellUser, MARKETING_METER_ACTOR,
} from "./common";
import { marketingInvoiceFor } from "./billing-invoice";
import { marketingOrderPaidByEvent } from "./billing-order";
import { marketingBindSavedPlan } from "./billing-plan-bind";
import { MarketingEventIn } from "./input";
import {
  marketingBillingRefuse, type MarketingBillingAnswer,
  type MarketingBillingEnv,
} from "./billing-types";

type Env = MarketingBillingEnv;
type Found = { client: string; charge: MarketingCharge; version: number };
type Out = MarketingBillingAnswer<{ applied: boolean;
  notice: string | null; inForce?: boolean }>;

async function locate(e: Env, ref: string): Promise<Found | null> {
  const all = await e.ports.store.operatorViewClientIds();
  if (!all.ok) return null;
  for (const client of all.clients) {
    const l = await e.ports.store.list(client, "charge",
      (c) => c.providerRef === ref);
    const hit = l.ok ? l.records[0] : undefined;
    if (hit) return { client, charge: hit.record, version: hit.version };
  }
  return null;
}

/** Applies a signed provider event once. */
export async function marketingHandleEvent(e: Env, input: unknown):
  Promise<Out> {
  const d = marketingDoor(MarketingEventIn, input);
  if (!d.ok) return d;
  const v = await e.ports.payments.verifyEvent(d.value.payload,
    d.value.signature);
  if (!v.ok) {
    return marketingBillingRefuse(
      v.code === "bad-signature" ? "bad-signature" : "bad-event", v.message);
  }
  const { id, kind: type, providerRef } = v.event;
  const kind = MarketingPaymentEventKind.safeParse(type);
  if (!kind.success) {
    return marketingBillingRefuse("bad-event", "an event we do not take");
  }
  const found = await locate(e, providerRef);
  if (!found) return marketingBillingRefuse("unknown-charge", "no such charge");
  const seen = await e.ports.store.get(found.client, "processed-event", id);
  if (seen.ok) return marketingOk({ applied: false, notice: null });
  return judge(e, found, id, kind.data);
}

async function judge(e: Env, f: Found, id: string, kind: MarketingEventKind):
  Promise<Out> {
  const seen = await e.ports.payments.readCharge(f.client,
    f.charge.providerRef);
  const same = seen.ok && marketingMoneyToFils(seen.charge.amount)
    === marketingMoneyToFils(f.charge.amount);
  const p = marketingEventEffect({ kind, stored: f.charge.state,
    provider: seen.ok ? seen.charge.state : null, sameAmount: same });
  const who = await payer(e, f.client, f.charge.id);
  const done = await apply(e, f, id, kind, p);
  if (!done.ok) return done;
  if (!done.fresh) return marketingOk({ applied: false, notice: null });
  await after(e, f, p, who, done.paid);
  if (p.effect === "mismatch") {
    return marketingBillingRefuse("amount-mismatch",
      "the provider's amount is not the stored one");
  }
  return marketingOk({ applied: true, notice: p.notice,
    ...(p.next ? { inForce: p.next === "succeeded" } : {}) });
}

async function apply(e: Env, f: Found, id: string, kind: string,
  p: MarketingEventEffect): Promise<MarketingBillingAnswer<{
  fresh: boolean; paid: MarketingCharge | null }>> {
  const now = await marketingNow(e.ports);
  const [day, s] = await Promise.all([e.ports.clock.localDate(),
    e.settings()]);
  if (!now.ok || !day.ok) {
    return marketingBillingRefuse("no-clock", "no clock");
  }
  const issued = p.next === "succeeded"
    ? await e.ports.store.issueInvoiceNumber(e.cap, { issuer: s.operatorClient,
      year: Number(day.date.slice(0, 4)), client: f.client,
      charge: f.charge.id }) : null;
  if (issued && !issued.ok) {
    return marketingBillingRefuse("store-failed", issued.message);
  }
  const { client } = f;
  const mark = { id, client, providerRef: f.charge.providerRef, kind,
    effect: p.effect, processedAt: now.instant };
  let paid: MarketingCharge | null = null;
  const tx = await e.ports.store.transaction(client, async (st) => {
    const m = await st.create(client, "processed-event", mark);
    if (!m.ok || !p.next) return m;
    const cur = await st.get(client, "charge", f.charge.id);
    if (!cur.ok || cur.record.state !== "pending") return cur;
    const invoice = issued ? marketingInvoiceFor({
      issued: issued.invoiceNumber, gross: cur.record.amount,
      date: day.date, tax: s.tax }) : null;
    const next = MarketingCharge.parse({ ...cur.record, state: p.next,
      ...(invoice ? { invoice } : {}) });
    const w = await st.replace(client, "charge", next, cur.version);
    if (!w.ok) return w;
    paid = next;
    if (cur.record.for.kind === "service") {
      return serviceEffect(st, client, cur.record, p.next, w);
    }
    if (p.next !== "failed") {
      const b = await marketingBindSavedPlan(st, client, next);
      return !b || b.ok ? w : b;
    }
    const plans = await st.list(client, "plan-approval",
      (a) => a.charge === f.charge.id);
    for (const a of plans.ok ? plans.records : []) {
      await st.remove(client, "plan-approval", a.record.id, a.version);
    }
    return w;
  });
  if (tx.ok) return marketingOk({ fresh: true, paid });
  if (tx.code === "exists") return marketingOk({ fresh: false, paid: null });
  return marketingBillingRefuse("store-failed", tx.message);
}

/** A call-back on a service charge: success marks the order paid; a
 * failure unlinks the charge so the next attempt starts clean. */
async function serviceEffect(st: MarketingStoreOps, client: string,
  c: MarketingCharge, next: string,
  w: MarketingAnswer<object, string>): Promise<MarketingAnswer<object,
  string>> {
  if (c.for.kind !== "service") return w;
  if (next === "succeeded") {
    const b = await marketingOrderPaidByEvent(st, client, c.for.order,
      c.id);
    return b.ok ? w : b;
  }
  const o = await st.get(client, "service-order", c.for.order);
  if (!o.ok || o.record.charge !== c.id || c.for.change) return w;
  const { charge: _gone, ...rest } = o.record;
  const r = await st.replace(client, "service-order", rest, o.version);
  return r.ok ? w : r;
}

async function after(e: Env, f: Found, p: MarketingEventEffect,
  who: Awaited<ReturnType<typeof payer>>, paid: MarketingCharge | null):
  Promise<void> {
  const { client, charge } = f;
  if (p.notice) {
    await marketingTellOperator(e.ports, client, [p.notice, charge.id]);
  }
  await marketingAuditNow(e.ports, client, MARKETING_METER_ACTOR, "charge",
    [charge.id]);
  if (!p.next || !who) return;
  await marketingTellUser(e.ports, client, who,
    p.next === "failed" ? "failure-notice" : "to-read",
    [p.next === "failed" ? "charge-failed" : "charged", charge.id]);
  if (p.next === "succeeded" && paid) {
    await e.ports.finance.record(client, { kind: "charge", charge: paid });
  }
}

async function payer(e: Env, client: string, chargeId: string) {
  const plans = await e.ports.store.list(client, "plan-approval",
    (a) => a.charge === chargeId);
  const tops = await e.ports.store.list(client, "top-up",
    (a) => a.charge === chargeId);
  const orders = await e.ports.store.list(client, "service-order",
    (o) => o.charge === chargeId || o.changes.some(
      (x) => x.charge === chargeId));
  const by = plans.ok && plans.records[0]
    ? plans.records[0].record.approvedBy
    : tops.ok && tops.records[0] ? tops.records[0].record.requestedBy
      : orders.ok && orders.records[0]
        ? orders.records[0].record.terms?.by ?? null : null;
  return by;
}
