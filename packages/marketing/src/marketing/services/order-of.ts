// The one answer to "same order?": yes, no or unknown. Two records that
// both name a job are compared. Where one or both name none (records from
// before every task carried its order) they are the same only if one
// order of the client alone could be meant; else it cannot be told, and
// unknown is never taken as yes: the account manager is asked, once.
import { HELD_TO } from "../../../../../tools/lib/held-to.mjs";
import type { MarketingAlarm } from "@payroll/contract";
import type { MarketingStore } from "../ports";
import { marketingHeldAlarm } from "./talks-held";

export type MarketingWork = { jobNumber?: string | undefined;
  period?: string | undefined };
export type MarketingSame = "yes" | "no" | "unknown";

/** `named`: the orders that could be meant (`marketingOrdersOf`). */
export function marketingSameOrder(a: MarketingWork, b: MarketingWork,
  named: readonly MarketingWork[]): MarketingSame {
  if (a.jobNumber && b.jobNumber) {
    return a.jobNumber === b.jobNumber ? "yes" : "no";
  }
  // two old records of one month, where no order of any job names it
  if (!a.jobNumber && !b.jobNumber && a.period && a.period === b.period
    && !named.some((w) => w.jobNumber)) return "yes";
  return named.length <= 1 ? "yes" : "unknown";
}

export const marketingWorkTag = (w: MarketingWork): string =>
  w.jobNumber ?? w.period ?? "";

/** The order a stored tag (`marketingWorkTag`) says. */
export const marketingTagWork = (tag: string): MarketingWork =>
  /^C-\d{4}-J\d{3}$/.test(tag) ? { jobNumber: tag } : { period: tag };

/** The orders a set of records speaks of, in their order. What names no
 * job is one of the jobbed orders of its period, where there is one, save
 * where `apart` says it is an order of its own. */
export function marketingOrdersOf<T extends MarketingWork>(
  rows: readonly T[], apart: (w: T) => boolean = () => false): T[] {
  const jobbed = rows.filter((w) => w.jobNumber);
  const near = (a: T, b: T) => !a.period || !b.period
    || a.period === b.period;
  return rows.filter((w, i) => w.jobNumber
    ? rows.findIndex((x) => x.jobNumber === w.jobNumber) === i
    : (apart(w) || !jobbed.some((x) => near(x, w)))
      && rows.findIndex((x) => !x.jobNumber && near(x, w)) === i);
}

/** The rows of `work`'s order, and those that cannot be told. */
export function marketingRowsOf<T extends MarketingWork>(
  rows: readonly T[], work: MarketingWork,
  named: readonly MarketingWork[] = marketingOrdersOf<MarketingWork>(rows)):
  { mine: T[]; unknown: T[] } {
  const said = rows.map((r) => [r, marketingSameOrder(r, work, named)] as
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
