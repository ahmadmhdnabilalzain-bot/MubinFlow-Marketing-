// The budget a period's paid orders make (LEDGER 4ez, 4vf): no person
// enters it and nobody approves a plan. It is worked out again from the
// record each time, so a payment told twice adds nothing.
import {
  MarketingPeriodBudget, marketingOrderPlanKey,
  type MarketingSignupOrder,
} from "@payroll/contract";
import type { MarketingStore } from "../ports";

/** The services whose payment makes a budget; an order that names none
 * is a package of the recommendation, which is social content. */
const BUDGETED = [undefined, "organic-social", "paid-social"];
/** The paid ads service: the client's ad money goes to the platforms
 * (4gr, 4hn), so its budget is the figure on their ads form. */
const ADS = "paid-social";

const aed = (fils: number) => `${Math.floor(fils / 100)}.${String(
  fils % 100).padStart(2, "0")}`;

export type PaidFor = { client: string; order: string; at: string;
  event: { id: string; amountFils: number };
  /** The monthly ad money an ads order states, in whole dirhams. */
  adMoneyAed?: (order: string) => Promise<number | undefined> };

type Made = { ok: true; period: string } | { ok: false; why: string };

/** The paid orders of one period and every different paid event of
 * theirs; a read that fails is thrown, never taken as "none". */
async function paidOf(store: MarketingStore, client: string,
  period: string) {
  const o = await store.list(client, "signup-order", (x) =>
    x.state === "paid" && BUDGETED.includes(x.service)
      && marketingOrderPlanKey(x) === period);
  if (!o.ok) throw new Error(o.message);
  const orders = o.records.map((r) => r.record);
  const ids = new Set(orders.map((x) => x.id));
  const p = await store.list(client, "signup-payment",
    (x) => x.kind === "paid" && ids.has(x.order));
  if (!p.ok) throw new Error(p.message);
  const events = new Map(p.records.map((r) => [r.record.id, r.record]));
  return { orders, events };
}

/** The sum of the ads orders' stated ad money; none without one. */
async function adMoney(orders: MarketingSignupOrder[], p: PaidFor) {
  let sum: number | undefined;
  for (const o of orders.filter((x) => x.service === ADS)) {
    const stated = await p.adMoneyAed?.(o.id);
    if (stated === undefined) {
      throw new Error(`no ad budget on record for order ${o.id}`);
    }
    sum = (sum ?? 0) + stated * 100;
  }
  return sum;
}

/** Writes the budget of the paid order's period. It throws when the
 * store cannot be read or written, so that it is tried again. */
export async function marketingRecordPaidBudget(store: MarketingStore,
  p: PaidFor): Promise<Made> {
  const o = await store.get(p.client, "signup-order", p.order);
  if (!o.ok && o.code !== "not-found") throw new Error(o.message);
  if (!o.ok) return { ok: false, why: "no such order" };
  const period = marketingOrderPlanKey(o.record);
  const { orders, events } = await paidOf(store, p.client, period);
  if (events.get(p.event.id)?.order !== p.order) {
    return { ok: false, why: "the order is not paid by a verified event" };
  }
  const had = await store.get(p.client, "period-budget", period);
  if (!had.ok && had.code !== "not-found") throw new Error(had.message);
  const ads = await adMoney(orders, p);
  const budgets = {
    contentCreating: aed([...events.values()]
      .reduce((sum, e) => sum + e.amountFils, 0)),
    boostingAndOthers: ads !== undefined ? aed(ads)
      : had.ok ? had.record.budgets.boostingAndOthers : "0.00" };
  if (had.ok && had.record.budgets.contentCreating
    === budgets.contentCreating && had.record.budgets.boostingAndOthers
    === budgets.boostingAndOthers) return { ok: true, period };
  const rec = MarketingPeriodBudget.safeParse({ client: p.client, period,
    enteredAt: p.at, budgets,
    ...(had.ok && had.record.days ? { days: had.record.days } : {}) });
  if (!rec.success) return { ok: false, why: "the budget is not whole" };
  const w = had.ok
    ? await store.replace(p.client, "period-budget", rec.data, had.version)
    : await store.create(p.client, "period-budget", rec.data);
  if (!w.ok) throw new Error(w.message);
  return { ok: true, period };
}
