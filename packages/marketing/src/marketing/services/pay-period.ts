// Whether a client's period is paid (LEDGER 4ez, step 11; 4nr: there
// is no month): the plan for
// the period is approved and its charge has succeeded, or there was
// nothing to charge. The orchestrator and the queue ask this before
// anything that spends; the client's preview page asks it too.
import {
  marketingPlanInForce, maySpend, type PeriodPayment, type SpendVerdict,
} from "@payroll/engine/marketing";
import { marketingFreeTalkTurn } from "./talk-before-payment";
import {
  MarketingCharge, MarketingPlanApproval, marketingOrderPlanKey,
} from "@payroll/contract";
import type { MarketingStore } from "../ports";
import { marketingFreeBeforePayment } from "./pre-payment";
import { marketingTalkTask } from "./talks-unclosed";
import { marketingOwnClient } from "./own-order";
import { marketingKeyedId } from "./common";

/** The state of one client's period (its key), read from the store. A
 * period with no approved plan is unpaid; an unreadable fact is unpaid,
 * with why. */
export async function marketingPeriodPayment(store: MarketingStore,
  client: string, period: string): Promise<PeriodPayment> {
  const l = await store.list(client, "plan-approval",
    (a) => a.period === period);
  if (!l.ok) return { period, paid: false, note: "plans unreadable" };
  const a = l.records.map((r) => r.record)
    .sort((x, y) => y.approvedAt.localeCompare(x.approvedAt))[0];
  // the approval's own charge decides; a paid order of the period counts
  // only where no charge of an approval says otherwise
  if (a?.charge === undefined && await paidOrder(store, client, period)) {
    return { period, paid: true };
  }
  if (a === undefined) return { period, paid: false,
    note: "no approved plan" };
  if (a.charge === undefined) return { period, paid: marketingPlanInForce(
    { approved: true, nothingToCharge: true }) };
  const c = await store.get(client, "charge", a.charge);
  if (!c.ok) return { period, paid: false, note: "charge unreadable" };
  const paid = marketingPlanInForce({ approved: true, nothingToCharge:
    false, chargeState: c.record.state });
  return paid ? { period, paid } : { period, paid,
    note: `charge ${c.record.state}` };
}

/** A paid order, of any service but the study, whose period this is. */
async function paidOrder(store: MarketingStore, client: string,
  period: string): Promise<boolean> {
  const l = await store.list(client, "signup-order", (o) =>
    o.state === "paid" && o.tier !== "study"
      && marketingOrderPlanKey(o) === period);
  return l.ok && l.records.length > 0;
}

/** A talk of our own order's client, or the maker it hands back to: no
 * payment is waited for. Its release gates stand as for any other. */
export async function marketingOwnTalk(store: MarketingStore,
  client: string, task: string): Promise<boolean> {
  if (!marketingOwnClient(client)) return false;
  const t = await store.get(client, "task", task);
  if (!t.ok) return false;
  if (marketingTalkTask(t.record)) return true;
  const told = await store.list(client, "consult",
    (c) => c.askerTask === task && c.state !== "open");
  return told.ok && told.records.length > 0;
}

/** A talk pays as the work it is about: its asker's task's period; so does
 * the maker it hands back to. Else, and where unread, `period`. */
export async function marketingSubjectPeriod(store: MarketingStore,
  client: string, task: string, period: string): Promise<string> {
  const t = await store.get(client, "task", task);
  if (!t.ok) return period;
  if (!marketingTalkTask(t.record)) {
    // walked on a day nothing plans, a maker its answered talk takes up
    // again pays as its own work
    if (!period.endsWith("-1d") || !t.record.period) return period;
    const told = await store.list(client, "consult",
      (c) => c.askerTask === task && c.state !== "open");
    return told.ok && told.records.length > 0 ? t.record.period : period;
  }
  if (!t.record.key) return period;
  const c = await store.get(client, "consult", t.record.key);
  if (!c.ok) return period;
  const work = await store.get(client, "task", c.record.askerTask);
  return work.ok && work.record.period ? work.record.period : period;
}

/** May an agent step on this document run? The one rule over the whole
 * step walk: nothing runs for a period that is not paid, and the study
 * that is paid for (or given free) is not stopped. */
export async function marketingStepGate(store: MarketingStore,
  gate: (client: string, period: string) => Promise<SpendVerdict>,
  s: { client: string; period: string; artifact: string; task?: string }):
  Promise<SpendVerdict> {
  const period = s.task ? await marketingSubjectPeriod(store, s.client,
    s.task, s.period) : s.period;
  if ((await gate(s.client, period)).ok) return { ok: true };
  if (s.task && await marketingOwnTalk(store, s.client, s.task)) {
    return { ok: true };
  }
  if (s.task && await marketingFreeTalkTurn(store, s.client, s.task)) {
    return { ok: true };
  }
  if (await marketingFreeBeforePayment(store, s)) return { ok: true };
  return gate(s.client, period);
}

/** The gate a walk or a queue worker holds: asks, then decides. */
export function marketingSpendGate(store: MarketingStore):
  (client: string, period: string) => Promise<SpendVerdict> {
  return async (client, period) => maySpend(
    await marketingPeriodPayment(store, client, period), true);
}

/** A task held for payment goes back to the queue once the period is
 * paid, so the walk after the payment runs it with no one to ask. A
 * task blocked for anything else is left alone. True when it resumed. */
export async function marketingResumePaid(store: MarketingStore,
  client: string, task: string, period: string,
  gate: (client: string, period: string) => Promise<SpendVerdict>):
  Promise<boolean> {
  const t = await store.get(client, "task", task);
  if (!t.ok || t.record.state !== "blocked"
    || t.record.blockedReason !== "payment") return false;
  if (!(await gate(client, period)).ok) return false;
  const { blockedReason: _r, blockedAt: _a, blockedNote: _n, ...rest } =
    t.record;
  const w = await store.replace(client, "task",
    { ...rest, state: "queued" }, t.version);
  return w.ok;
}

/** A verified payment of a social package order (LEDGER 4ez, 4vf): what
 * the client chose and paid is the plan they approved. Written once for
 * the payment event, never for an order that is not paid, with the
 * charge the event settled and the order's owner as the signer. The
 * run budget's gate reads it. */
export async function marketingRecordPlanPayment(store: MarketingStore,
  p: { client: string; order: string; event: { id: string;
    amountFils: number }; at: string }):
  Promise<{ ok: true; id: string } | { ok: false; why: string }> {
  const o = await store.get(p.client, "signup-order", p.order);
  if (!o.ok) return { ok: false, why: "no such order" };
  const pays = await store.list(p.client, "signup-payment",
    (x) => x.order === p.order && x.kind === "paid" && x.id === p.event.id);
  if (!pays.ok || pays.records.length === 0 || o.record.state !== "paid") {
    return { ok: false, why: "the order is not paid by a verified event" };
  }
  const t = await store.list(p.client, "terms");
  const by = t.ok ? t.records[0]?.record.by : undefined;
  if (!by) return { ok: false, why: "the client has no owner on record" };
  const id = marketingKeyedId("social-plan", p.client, p.order, p.event.id);
  const had = await store.get(p.client, "plan-approval", id);
  if (had.ok) return { ok: true, id };
  const aed = `${Math.floor(p.event.amountFils / 100)}.${String(
    p.event.amountFils % 100).padStart(2, "0")}`;
  const charge = MarketingCharge.safeParse({ id, client: p.client,
    providerRef: p.event.id, amount: aed, state: "succeeded",
    for: { kind: "plan", planApproval: id, contentCreatingBudget: aed },
    chargedAt: p.at });
  const plan = MarketingPlanApproval.safeParse({ id, client: p.client,
    period: marketingOrderPlanKey(o.record), approvedBy: by,
    approvedAt: p.at, budgets: { contentCreating: aed,
      boostingAndOthers: "0.00" },
    documents: [{ artifact: "budget-allocation", version: 1 }],
    standingReleases: [], charge: id,
    });
  if (!charge.success || !plan.success) {
    return { ok: false, why: "the approval is not whole" };
  }
  const c = await store.create(p.client, "charge", charge.data);
  if (!c.ok && c.code !== "exists") return { ok: false, why: c.message };
  const w = await store.create(p.client, "plan-approval", plan.data);
  return w.ok || w.code === "exists" ? { ok: true, id }
    : { ok: false, why: w.message };
}
