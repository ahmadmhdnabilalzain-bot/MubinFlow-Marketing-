// The one answer to "same order?": yes, no or unknown. Two records that
// both name a job are compared. Where one or both name none (records from
// before every task carried its order) they are the same only if one
// order of the client ran at their date (client-orders.ts), never judged
// from the records themselves; else it cannot be told, and unknown is never
// taken as yes: the account manager is asked, once.
import { HELD_TO } from "../../../../../tools/lib/held-to.mjs";
import type { MarketingAlarm } from "@payroll/contract";
import {
  marketingRaised, type MarketingStore, type MarketingStoreOps,
} from "../ports";
import { marketingHeldAlarm } from "./talks-held";
import {
  marketingClientOrders, marketingRunning, marketingServicesMaking,
  MARKETING_ORDER_STARTS, type MarketingOrder, type MarketingWork,
} from "./client-orders";

export { marketingClientOrders, marketingRunning };
export type { MarketingOrder, MarketingWork };
export type MarketingSame = "yes" | "no" | "unknown";

/** What is asked about, where the records do not say it themselves. */
export type MarketingAsked = { period?: string | undefined;
  service?: string | undefined };

const artifactOf = (w: MarketingWork) => (w as {
  envelope?: { artifact?: string } }).envelope?.artifact ?? "";

/** `orders`: the client's (`marketingClientOrders`), of which only those
 * running on the date of the piece, of its service, count. The order
 * asking, and one a record names, count too. */
export function marketingSameOrder(a: MarketingWork, b: MarketingWork,
  orders: readonly MarketingOrder[], of: MarketingAsked = {}):
  MarketingSame {
  if (a.jobNumber && b.jobNumber) {
    return a.jobNumber === b.jobNumber ? "yes" : "no";
  }
  // the date is that of the record that names no order
  const [bare, named] = a.jobNumber ? [b, a] : [a, b];
  const date = of.period ?? bare.period ?? named.period;
  const kind = artifactOf(bare) || artifactOf(named);
  const services = of.service ? [of.service] : marketingServicesMaking(kind);
  let running = marketingRunning(orders, date, services);
  // a piece's service only narrows; a plan of one service waits for it
  if (!running.length && !of.service
    && !MARKETING_ORDER_STARTS.some(([a]) => a === kind)) {
    running = marketingRunning(orders, date);
  }
  // orders, and none of them running then: it is held
  if (orders.length && !running.length) return "unknown";
  const all = new Set([...running, named].flatMap((w) => w.jobNumber ?? []));
  return all.size <= 1 ? "yes" : "unknown";
}

export const marketingWorkTag = (w: MarketingWork): string =>
  w.jobNumber ?? w.period ?? "";

/** The order a stored tag (`marketingWorkTag`) says. */
export const marketingTagWork = (tag: string): MarketingWork =>
  /^C-\d{4,}-J\d{3,}$/.test(tag) ? { jobNumber: tag } : { period: tag };

/** The orders a set of records names, in their order, to list them. What
 * names no job is one of the jobbed orders of its period, where there is
 * one. It never says whether two records are of one order. */
export function marketingOrdersOf<T extends MarketingWork>(
  rows: readonly T[]): T[] {
  const jobbed = rows.filter((w) => w.jobNumber);
  const near = (a: T, b: T) => !a.period || !b.period
    || a.period === b.period;
  return rows.filter((w, i) => w.jobNumber
    ? rows.findIndex((x) => x.jobNumber === w.jobNumber) === i
    : !jobbed.some((x) => near(x, w))
      && rows.findIndex((x) => !x.jobNumber && near(x, w)) === i);
}

/** The rows of `work`'s order, and those that cannot be told. */
export function marketingRowsOf<T extends MarketingWork>(
  rows: readonly T[], work: MarketingWork,
  orders: readonly MarketingWork[]): { mine: T[]; unknown: T[] } {
  const said = rows.map((r) => [r, marketingSameOrder(r, work, orders)] as
    const);
  const of = (w: MarketingSame) => said.filter(([, s]) => s === w)
    .map(([r]) => r);
  return { mine: of("yes"), unknown: of("unknown") };
}

/** The one row that asks which order a record is of; true where it
 * stands. The answer is the job number alone. */
export async function marketingAskOrder(store: MarketingStore,
  client: string, subject: string, orders: readonly string[],
  at: string): Promise<boolean> {
  const words = `It cannot be told which order this is of: ${
    orders.join(" or ")}. It waits. Answer with the order's number only.`;
  const jobs = orders.filter((o) => marketingTagWork(o).jobNumber);
  // asked in a step: kept though the step is refused or fails
  marketingRaised((s) => marketingAskOrder(s, client, subject, orders, at));
  return marketingHeldAlarm(store, client, subject, subject, words, at,
    "run", HELD_TO, undefined, undefined,
    (jobs.length ? jobs : undefined) as MarketingAlarm["asked"]);
}

/** The order a person answered that row with, if they have. */
export async function marketingOrderSaid(store: Pick<MarketingStore, "get">,
  client: string, subject: string): Promise<string | undefined> {
  const got = await store.get(client, "alarm", `talk-held/${subject}`);
  const said = got.ok ? got.record.answer?.words : undefined;
  return said?.trim().replace(/\.$/, "").toUpperCase();
}
