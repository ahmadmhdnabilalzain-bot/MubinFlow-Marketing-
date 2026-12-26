// Whether a client's period is paid (LEDGER 4ez, step 11; 4nr: there
// is no month): a paid order's. The orchestrator and
// the queue ask this before anything that spends; the client's preview
// page asks it too.
import {
  maySpend, type PeriodPayment, type SpendVerdict,
} from "@payroll/engine/marketing";
import { marketingPaidOrder } from "./paid-order";
import { marketingFreeTalkTurn } from "./talk-before-payment";
import {
  MarketingPeriodBudget, marketingOrderPlanKey,
} from "@payroll/contract";
import type { MarketingStore } from "../ports";

/** The state of one client's period (its key): paid by a paid order of
 * it, and by nothing else. An unreadable store is unpaid, with why. */
export async function marketingPeriodPayment(store: MarketingStore,
  client: string, period: string): Promise<PeriodPayment> {
  const order = await marketingPaidOrder(store, client, { period });
  return order ? { period, paid: true } : { period, paid: false,
    note: order === null ? "orders unreadable" : "no paid order" };
}

/** May an agent step on this document run? The one rule over the whole
 * step walk: nothing runs for a period that is not paid but the turns of
 * the first chat's talk and the brief the client confirms (LEDGER 5dw):
 * both come before the link, so nothing waits for them after it. */
export async function marketingStepGate(store: MarketingStore,
  gate: (client: string, period: string) => Promise<SpendVerdict>,
  s: { client: string; period: string; artifact: string;
    task?: string }):
  Promise<SpendVerdict> {
  if (s.artifact === "client-brief") return { ok: true };
  if ((await gate(s.client, s.period)).ok) return { ok: true };
  if (s.task && await marketingFreeTalkTurn(store, s.client, s.task)) {
    return { ok: true };
  }
  return gate(s.client, s.period);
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

/** A verified payment of a social package order (LEDGER 4ez, 4vf)
 * makes the period's budget for that order: no person enters it and
 * nobody approves a plan. The content budget is the sum paid; the
 * advertising money the client stated stays. One budget for a period:
 * the same payment again writes nothing. */
export async function marketingRecordPaidBudget(store: MarketingStore,
  p: { client: string; order: string; event: { id: string;
    amountFils: number }; at: string }):
  Promise<{ ok: true; period: string } | { ok: false; why: string }> {
  const o = await store.get(p.client, "signup-order", p.order);
  if (!o.ok) return { ok: false, why: "no such order" };
  const pays = await store.list(p.client, "signup-payment",
    (x) => x.order === p.order && x.kind === "paid" && x.id === p.event.id);
  if (!pays.ok || pays.records.length === 0 || o.record.state !== "paid") {
    return { ok: false, why: "the order is not paid by a verified event" };
  }
  const period = marketingOrderPlanKey(o.record);
  const aed = `${Math.floor(p.event.amountFils / 100)}.${String(
    p.event.amountFils % 100).padStart(2, "0")}`;
  const had = await store.get(p.client, "period-budget", period);
  // a store that fails is thrown, so the start is tried again
  if (!had.ok && had.code !== "not-found") throw new Error(had.message);
  if (had.ok && had.record.budgets.contentCreating === aed) {
    return { ok: true, period };
  }
  const rec = MarketingPeriodBudget.safeParse({ client: p.client, period,
    enteredAt: p.at, budgets: { contentCreating: aed, boostingAndOthers:
      had.ok ? had.record.budgets.boostingAndOthers : "0.00" },
    ...(had.ok && had.record.days ? { days: had.record.days } : {}) });
  if (!rec.success) return { ok: false, why: "the budget is not whole" };
  const w = had.ok
    ? await store.replace(p.client, "period-budget", rec.data, had.version)
    : await store.create(p.client, "period-budget", rec.data);
  if (!w.ok) throw new Error(w.message);
  return { ok: true, period };
}
