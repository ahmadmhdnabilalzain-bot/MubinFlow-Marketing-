// The one answer to "same order?": yes, no or unknown. Two records that
// both name a job are compared. Where one or both name none (records from
// before every task carried its order) they are the same only if the
// client has one order in all, read from its job records and never from
// the records being judged; else it cannot be told, and unknown is never
// taken as yes: the account manager is asked, once.
import { HELD_TO } from "../../../../../tools/lib/held-to.mjs";
import type { MarketingAlarm } from "@payroll/contract";
import type { MarketingStore, MarketingStoreOps } from "../ports";
import { marketingUnreadNote } from "./talks-read";
import { marketingHeldAlarm } from "./talks-held";

export type MarketingWork = { jobNumber?: string | undefined;
  period?: string | undefined };
export type MarketingSame = "yes" | "no" | "unknown";

/** The client's orders, from its job records: the one reader. */
export async function marketingClientOrders(
  store: Pick<MarketingStoreOps, "list">, client: string):
  Promise<MarketingWork[]> {
  const l = await store.list(client, "job");
  // unread, no order can be told: the step stops
  if (!l.ok) throw new Error(marketingUnreadNote(client,
    "the job records").why);
  return l.records.map((r) => ({ jobNumber: r.record.number }));
}

/** `orders`: the client's (`marketingClientOrders`). The order asking,
 * and one a record names, count too. */
export function marketingSameOrder(a: MarketingWork, b: MarketingWork,
  orders: readonly MarketingWork[]): MarketingSame {
  if (a.jobNumber && b.jobNumber) {
    return a.jobNumber === b.jobNumber ? "yes" : "no";
  }
  const all = new Set([...orders, a, b].flatMap((w) => w.jobNumber ?? []));
  return all.size <= 1 ? "yes" : "unknown";
}

export const marketingWorkTag = (w: MarketingWork): string =>
  w.jobNumber ?? w.period ?? "";

/** The order a stored tag (`marketingWorkTag`) says. */
export const marketingTagWork = (tag: string): MarketingWork =>
  /^C-\d{4}-J\d{3}$/.test(tag) ? { jobNumber: tag } : { period: tag };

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
