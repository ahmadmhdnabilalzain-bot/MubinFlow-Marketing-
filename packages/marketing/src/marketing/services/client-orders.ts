// A client's orders and when each runs: the one reader. A pick of a plan
// opens its job before any payment, so the job of a checkout that was
// never paid is no order. A monthly order runs its period; a site or a
// logo from its payment. A closed job, or an order bought again, ends.
import { marketingOrderPlanKey } from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import { marketingUnreadNote } from "./talks-read";

export type MarketingWork = { jobNumber?: string | undefined;
  period?: string | undefined };
/** `from` and `to` are days, both inside; absent is open. */
export type MarketingOrder = MarketingWork & {
  service?: string | undefined; from?: string | undefined;
  to?: string | undefined; paid?: string | undefined };

const MONTHLY: readonly string[] =
  ["organic-social", "paid-social", "search-optimisation"];
const DAY_MS = 86_400_000;
const shift = (day: string, by: number) => new Date(
  Date.parse(`${day}T00:00:00Z`) + by * DAY_MS).toISOString().slice(0, 10);

/** The first and last day of a period key `YYYY-MM-DD-Nd`. */
export function marketingSpan(period: string | undefined):
  { from: string; to: string } | undefined {
  const m = /^(\d{4}-\d\d-\d\d)-(\d+)d$/.exec(period ?? "");
  return m ? { from: m[1]!, to: shift(m[1]!, Number(m[2]) - 1) }
    : undefined;
}

const earlier = (a: string | undefined, b: string | undefined) =>
  a === undefined || (b !== undefined && b < a) ? b : a;

/** The orders that run on some day of `period` and are of `service`;
 * either one unknown does not narrow. The service is known only where the
 * kind of the piece tells it (a calendar, a paid plan, the ads budget):
 * every other piece is held against orders of all services. */
export function marketingRunning(orders: readonly MarketingOrder[],
  period: string | undefined, service?: string): MarketingOrder[] {
  const at = marketingSpan(period);
  return orders.filter((o) =>
    (!service || !o.service || o.service === service)
    && (!at || ((o.from === undefined || o.from <= at.to)
      && (o.to === undefined || o.to >= at.from))));
}

export async function marketingClientOrders(
  store: Pick<MarketingStoreOps, "list">, client: string):
  Promise<MarketingOrder[]> {
  // unread, no order can be told: the step stops
  const unread = (what: string) =>
    new Error(marketingUnreadNote(client, what).why);
  const l = await store.list(client, "job");
  if (!l.ok) throw unread("the job records");
  if (!l.records.length) return [];
  const o = await store.list(client, "signup-order");
  const h = await store.list(client, "job-history");
  if (!o.ok || !h.ok) throw unread("the orders");
  const paid = new Map(o.records.map((r) => [r.record.id, r.record]));
  const day = (at: string | undefined) => at?.slice(0, 10);
  return l.records.flatMap(({ record: job }) => {
    const order = job.order === undefined ? undefined : paid.get(job.order);
    if (order && order.state !== "paid") return [];
    const last = h.records.map((r) => r.record)
      .filter((e) => e.jobNumber === job.number)
      .sort((a, b) => a.seq - b.seq).at(-1);
    let from = day(order?.paidAt), to: string | undefined;
    if (order?.service && MONTHLY.includes(order.service)) {
      const span = marketingSpan(marketingOrderPlanKey(order));
      from = span?.from;
      to = span?.to;
    }
    if (last?.kind === "closed") to = earlier(to, day(last.at));
    const next = order?.replacedBy === undefined ? undefined
      : paid.get(order.replacedBy);
    if (next?.state === "paid" && next.paidAt) {
      to = earlier(to, shift(day(next.paidAt)!, -1));
    }
    return [{ jobNumber: job.number, service: order?.service, from, to,
      paid: order?.paidAt ?? job.openedAt }];
  });
}
