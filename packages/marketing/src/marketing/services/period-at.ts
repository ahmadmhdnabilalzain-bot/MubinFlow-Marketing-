// The period a client is in on a given day (LEDGER 4nr): there is no
// calendar month to fall back on, so the period is found in what the
// client chose and what was approved: the plan's own approval first,
// then the budget entered for a period, then the sign-up order, then
// what the walk itself kept for the period (its scope, its tasks). The
// latest start wins when periods overlap. None found: null, and the
// caller says so; it never invents a month.
import {
  marketingDubaiDay, marketingPeriodFrom, marketingPeriodHas,
  marketingOrderPlanKey, marketingPeriodKey,
  marketingPeriodOf, type MarketingPlanPeriod,
} from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import { marketingKeptAll } from "./talks-read";

/** The day in Dubai of an instant: the contract's one reading. */
export const marketingGulfDay = marketingDubaiDay;

// latest start first; of one start, the longer period
const latestStart = (keys: string[]): string | null =>
  keys.sort((a, b) => b.slice(0, 10).localeCompare(a.slice(0, 10))
    || Number(b.slice(11, -1)) - Number(a.slice(11, -1)))[0] ?? null;

/** A budget saved with no period stated sits under its day alone: it
 * holds the default days from that date. */
export const MARKETING_DEFAULT_PERIOD_DAYS = 30;

function budgetHas(b: { period: string; days?: number | undefined },
  day: string): boolean {
  const p = marketingPeriodOf(b.period);
  if (!p || p.days !== 1 || b.days !== undefined) {
    return marketingPeriodHas(b.period, day);
  }
  const own = marketingPeriodFrom(p.start, MARKETING_DEFAULT_PERIOD_DAYS);
  return own !== null
    && marketingPeriodHas(marketingPeriodKey(own), day);
}

/** The key of the period of this client that holds `day`, or null. */
export async function marketingPeriodAt(
  ops: Pick<MarketingStoreOps, "list">, client: string,
    day: string): Promise<string | null> {
  const holds = (k: string) => marketingPeriodHas(k, day);
  const plans = await ops.list(client, "plan-approval",
    (a) => holds(a.period));
  if (plans.ok && plans.records.length > 0) {
    return latestStart(plans.records.map((r) => r.record.period));
  }
  const budgets = await ops.list(client, "period-budget",
    (b) => budgetHas(b, day));
  if (budgets.ok && budgets.records.length > 0) {
    return latestStart(budgets.records.map((r) => r.record.period));
  }
  // an order moved at payment holds its days for the plan's own key
  const orders = await ops.list(client, "signup-order",
    (o) => o.replacedBy === undefined
      && holds(marketingPeriodKey(o.period as MarketingPlanPeriod)));
  if (orders.ok && orders.records.length > 0) {
    return latestStart(orders.records.map((r) =>
      marketingOrderPlanKey(r.record)));
  }
  const scopes = await ops.list(client, "scope", (x) => holds(x.period));
  if (scopes.ok && scopes.records.length > 0) {
    return latestStart(scopes.records.map((r) => r.record.period));
  }
  const tasks = await marketingKeptAll(ops, client, "task",
    (t) => holds(t.period));
  if (tasks.is === "unreadable") throw new Error(tasks.why);
  return latestStart(tasks.records.map((r) => r.record.period));
}

/** The period the set-up is about: the one that holds `day`, else the
 * next one the client has stated a budget for, so that a start chosen
 * for later is not asked again; else what a day alone holds. */
export async function marketingBudgetPeriodFor(
  ops: Pick<MarketingStoreOps, "list">, client: string, day: string):
  Promise<string | null> {
  const held = await marketingPeriodAt(ops, client, day);
  if (held !== null && !held.endsWith("-1d")) return held;
  const later = await ops.list(client, "period-budget",
    (b) => b.period.slice(0, 10) > day);
  const keys = later.ok ? later.records.map((r) => r.record.period) : [];
  return keys.sort()[0] ?? held;
}
