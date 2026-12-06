// A signed event from the payment provider: verified through the
// port, applied once by its own id (a stored record, written in the
// same transaction as its effect), and never trusted for an amount.
// The stored charge is the truth; a disagreement is a notice.
import {
  MarketingCharge, MarketingPaymentEventKind, type MarketingProcessedEvent,
} from "@payroll/contract";
import { marketingMoneyToFils } from "@payroll/engine/marketing";
import { marketingOk } from "../ports";
import {
  marketingAuditNow, marketingDoor, marketingNow, marketingTellOperator,
  marketingTellUser, MARKETING_METER_ACTOR,
} from "./common";
import { marketingInvoiceFor } from "./billing-invoice";
import { MarketingEventIn } from "./input";
import {
  marketingBillingRefuse, type MarketingBillingAnswer,
  type MarketingBillingEnv,
} from "./billing-types";

type Env = MarketingBillingEnv;
type Effect = MarketingProcessedEvent["effect"];
type Found = { client: string; charge: MarketingCharge; version: number };
type Out = MarketingBillingAnswer<{ applied: boolean;
  notice: string | null; inForce?: boolean }>;
type Plan = { effect: Effect; notice: string | null;
  next?: MarketingCharge; drop?: boolean };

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
  const { id, type, providerRef } = v.event;
  const kind = MarketingPaymentEventKind.safeParse(type);
  if (!providerRef || !kind.success) {
    return marketingBillingRefuse("bad-event", "an event we do not take");
  }
  const found = await locate(e, providerRef);
  if (!found) return marketingBillingRefuse("unknown-charge", "no such charge");
  const seen = await e.ports.store.get(found.client, "processed-event", id);
  if (seen.ok) return marketingOk({ applied: false, notice: null });
  return judge(e, found, id, kind.data);
}

function plan(kind: string, c: MarketingCharge, same: boolean,
  theirs: string | null, invoice: MarketingCharge["invoice"] | null): Plan {
  if (!same) return { effect: "mismatch", notice: "amount-mismatch" };
  if (kind === "dispute.opened") {
    return { effect: "noticed", notice: "charge-disputed" };
  }
  if (kind === "dispute.closed") return { effect: "none", notice: null };
  if (kind === "charge.succeeded") {
    if (c.state === "pending" && theirs === "succeeded" && invoice) {
      return { effect: "succeeded", notice: null,
        next: { ...c, state: "succeeded", invoice } };
    }
    return c.state === "succeeded" || c.state === "refunded"
      ? { effect: "none", notice: null }
      : { effect: "noticed", notice: "charge-disagrees" };
  }
  if (kind === "charge.failed") {
    return c.state === "pending"
      ? { effect: "failed", notice: null, drop: true,
        next: { ...c, state: "failed" } }
      : c.state === "failed" ? { effect: "none", notice: null }
        : { effect: "noticed", notice: "charge-disagrees" };
  }
  return c.state === "refunded" ? { effect: "none", notice: null }
    : { effect: "noticed", notice: "refund-outside" };
}

async function judge(e: Env, f: Found, id: string, kind: string): Promise<Out> {
  const seen = await e.ports.payments.readCharge(f.client,
    f.charge.providerRef);
  const same = seen.ok && marketingMoneyToFils(seen.charge.amount)
    === marketingMoneyToFils(f.charge.amount);
  const [day, s] = await Promise.all([e.ports.clock.localDate(),
    e.settings()]);
  const invoice = day.ok ? marketingInvoiceFor({ chargeId: f.charge.id,
    gross: f.charge.amount, date: day.date, tax: s.tax }) : null;
  const p = plan(kind, f.charge, same,
    seen.ok ? seen.charge.state : null, invoice);
  const who = await payer(e, f.client, f.charge.id);
  const done = await apply(e, f, id, kind, p);
  if (!done.ok) return done;
  if (!done.fresh) return marketingOk({ applied: false, notice: null });
  await after(e, f, p, who);
  if (p.effect === "mismatch") {
    return marketingBillingRefuse("amount-mismatch",
      "the provider's amount is not the stored one");
  }
  return marketingOk({ applied: true, notice: p.notice,
    ...(p.next ? { inForce: p.effect === "succeeded" } : {}) });
}

async function apply(e: Env, f: Found, id: string, kind: string, p: Plan):
  Promise<MarketingBillingAnswer<{ fresh: boolean }>> {
  const now = await marketingNow(e.ports);
  if (!now.ok) return marketingBillingRefuse("no-clock", now.message);
  const { client } = f;
  const mark = { id, client, providerRef: f.charge.providerRef, kind,
    effect: p.effect, processedAt: now.instant };
  const tx = await e.ports.store.transaction(client, async (s) => {
    const m = await s.create(client, "processed-event", mark);
    if (!m.ok) return m;
    if (!p.next) return marketingOk();
    const w = await s.replace(client, "charge",
      MarketingCharge.parse(p.next), f.version);
    if (!w.ok || !p.drop) return w;
    const plans = await s.list(client, "plan-approval",
      (a) => a.charge === f.charge.id);
    for (const a of plans.ok ? plans.records : []) {
      await s.remove(client, "plan-approval", a.record.id, a.version);
    }
    return w;
  });
  if (tx.ok) return marketingOk({ fresh: true });
  if (tx.code === "exists") return marketingOk({ fresh: false });
  return marketingBillingRefuse("store-failed", tx.message);
}

async function after(e: Env, f: Found, p: Plan,
  who: Awaited<ReturnType<typeof payer>>): Promise<void> {
  const { client, charge } = f;
  if (p.notice) {
    await marketingTellOperator(e.ports, client, [p.notice, charge.id]);
  }
  await marketingAuditNow(e.ports, client, MARKETING_METER_ACTOR, "charge",
    [charge.id]);
  if (p.effect !== "succeeded" && p.effect !== "failed") return;
  if (!who) return;
  await marketingTellUser(e.ports, client, who,
    p.effect === "failed" ? "failure-notice" : "to-read",
    [p.effect === "failed" ? "charge-failed" : "charged", charge.id]);
  if (p.effect === "succeeded") {
    await e.ports.finance.record(client,
      { kind: "charge", charge: p.next as MarketingCharge });
  }
}

async function payer(e: Env, client: string, chargeId: string) {
  const plans = await e.ports.store.list(client, "plan-approval",
    (a) => a.charge === chargeId);
  const tops = await e.ports.store.list(client, "top-up",
    (a) => a.charge === chargeId);
  const by = plans.ok && plans.records[0]
    ? plans.records[0].record.approvedBy
    : tops.ok && tops.records[0] ? tops.records[0].record.requestedBy : null;
  return by;
}
