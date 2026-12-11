// Whether a client's month is paid (LEDGER 4ez, step 11): the plan for
// the period is approved and its charge has succeeded, or there was
// nothing to charge. The orchestrator and the queue ask this before
// anything that spends; the client's preview page asks it too.
import {
  marketingPlanInForce, maySpend, type MonthPayment, type SpendVerdict,
} from "@payroll/engine/marketing";
import type { MarketingStore } from "../ports";

/** The state of one client's month, read from the store. A month with
 * no approved plan is unpaid; an unreadable fact is unpaid, with why. */
export async function marketingMonthPayment(store: MarketingStore,
  client: string, month: string): Promise<MonthPayment> {
  const l = await store.list(client, "plan-approval",
    (a) => a.period === month);
  if (!l.ok) return { month, paid: false, note: "plans unreadable" };
  const a = l.records.map((r) => r.record)
    .sort((x, y) => y.approvedAt.localeCompare(x.approvedAt))[0];
  if (a === undefined) return { month, paid: false,
    note: "no approved plan" };
  if (a.charge === undefined) return { month, paid: marketingPlanInForce(
    { approved: true, nothingToCharge: true }) };
  const c = await store.get(client, "charge", a.charge);
  if (!c.ok) return { month, paid: false, note: "charge unreadable" };
  const paid = marketingPlanInForce({ approved: true, nothingToCharge:
    false, chargeState: c.record.state });
  return paid ? { month, paid } : { month, paid,
    note: `charge ${c.record.state}` };
}

/** The gate a walk or a queue worker holds: asks, then decides. */
export function marketingSpendGate(store: MarketingStore):
  (client: string, month: string) => Promise<SpendVerdict> {
  return async (client, month) => maySpend(
    await marketingMonthPayment(store, client, month), true);
}

/** A task held for payment goes back to the queue once the month is
 * paid, so the walk after the payment runs it with no one to ask. A
 * task blocked for anything else is left alone. True when it resumed. */
export async function marketingResumePaid(store: MarketingStore,
  client: string, task: string, month: string,
  gate: (client: string, month: string) => Promise<SpendVerdict>):
  Promise<boolean> {
  const t = await store.get(client, "task", task);
  if (!t.ok || t.record.state !== "blocked"
    || t.record.blockedReason !== "payment") return false;
  if (!(await gate(client, month)).ok) return false;
  const { blockedReason: _r, blockedAt: _a, blockedNote: _n, ...rest } =
    t.record;
  const w = await store.replace(client, "task",
    { ...rest, state: "queued" }, t.version);
  return w.ok;
}
