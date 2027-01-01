// Which order a matter with no job is about (LEDGER 5dp). An order is one
// that is paid and not ended. It is told by the matter's service and its
// period; only two of one service and period are held, on one row that
// the team answers with the job number.
import {
  marketingDubaiDay, type MarketingArtifactId,
} from "@payroll/contract";
import {
  marketingServiceOf, type MarketingTalk,
} from "@payroll/engine/marketing";
import type { MarketingStore } from "../ports";
import {
  marketingNamedOrders, marketingRunning, marketingSpan,
  type MarketingJobRef, type MarketingNamedOrder,
} from "./client-orders";
import { marketingHeldOver } from "./talks-held";
import { marketingAskOrder, marketingOrderSaid } from "./order-of";

/** What a matter with no job is about; `on` is its day. */
export type MarketingMatterAbout = { matter?: string | undefined;
  service?: string | undefined; period?: string | undefined;
  on?: string | undefined };

/** Held, and its own row asks the team: no other row is filed for it. */
export class MarketingOrderAsked extends Error {}

const SIGNUP: Readonly<Record<string, string>> = { paid: "paid-social",
  "paid-search": "paid-social", "search-keywords": "search-optimisation" };
/** A document's or a talk's service, by the name an order says. */
export const marketingOrderService = (s: string | undefined) =>
  s === undefined || s === "always" ? undefined : SIGNUP[s] ?? s;

/** The order the team answered this matter's row with. */
async function answered(store: MarketingStore, client: string,
  subject: string, orders: readonly MarketingNamedOrder[]) {
  const said = await marketingOrderSaid(store, client, subject);
  return said === undefined ? undefined
    : orders.find((o) => o.job === said);
}

async function held(store: MarketingStore, client: string,
  subject: string, orders: readonly MarketingNamedOrder[]):
  Promise<MarketingNamedOrder> {
  const now = new Date().toISOString();
  const named = await answered(store, client, subject, orders);
  if (named) {
    await marketingHeldOver(store, client, subject, "the order was named",
      now);
    return named;
  }
  const why = `no ruling: the matter belongs to one order, and which of `
    + `the client's ${orders.length} orders cannot be told`;
  if (!await marketingAskOrder(store, client, subject,
    orders.map((o) => o.job ?? o.id), now)) {
    throw new Error(`no alarm could be raised: ${why}`);
  }
  throw new MarketingOrderAsked(why);
}

/** The orders the matter may be of, and those over before its date. */
function told(all: readonly MarketingNamedOrder[],
  about: MarketingMatterAbout) {
  const date = about.period ?? (about.on === undefined ? undefined
    : marketingDubaiDay(about.on));
  const from = marketingSpan(about.period)?.from ?? date
    ?? marketingDubaiDay(new Date().toISOString());
  const ended = new Set(all.filter((o) => o.to !== undefined
    && o.to < from).map((o) => o.id));
  const service = marketingOrderService(about.service);
  // client-orders.ts says which run on that date; none known narrows none
  const period = date === undefined || /-\d+d$/.test(date) ? date
    : `${date.slice(0, 10)}-1d`;
  const runs = (orders: readonly MarketingNamedOrder[], s?: string) =>
    marketingRunning(orders, period, s) as MarketingNamedOrder[];
  const mine = all.filter((o) => !service || !o.service
    || o.service === service);
  // none of its service at all: the client's others, on that date
  if (!mine.length) {
    return { ended, set: runs(all) };
  }
  let set = runs(mine, service);
  // over by then: the ones that ran are told; else none had begun
  if (!set.length) set = mine.filter((o) => ended.has(o.id));
  return { ended, set: set.length ? set : mine };
}

/** `of`: the matter's order; undefined where it is the client's as a
 * whole, or no order is paid. `count`: the orders there are. `ended`:
 * those over before the matter's date. */
export async function marketingMatterOrder(store: MarketingStore,
  client: string, jobs: readonly MarketingJobRef[], named: ReadonlySet<string>,
  about: MarketingMatterAbout):
  Promise<{ count: number; of?: string; ended: ReadonlySet<string> }> {
  const all = await marketingNamedOrders(store, client, jobs, named,
    marketingOrderService);
  const { set, ended } = told(all, about);
  const count = all.length;
  if (set.length === 1) return { count, of: set[0]!.id, ended };
  const twice = new Set(set.map((o) => o.service)).size < set.length;
  if (!twice) return { count, ended };
  const subject = `which order ${about.matter ?? about.service
    ?? "a matter"}`;
  return { count, ended,
    of: (await held(store, client, subject, set)).id };
}

const CHANNEL: Readonly<Record<string, string>> = {
  "search-change-set": "search-optimisation",
  "ad-reading": "paid-social", "click-cap": "paid-social" };

/** What a talk is about: its channel, the document and the period of the
 * task it was asked in, and the day it was opened. */
export async function marketingTalkAbout(
  store: Pick<MarketingStore, "get">, t: MarketingTalk):
  Promise<MarketingMatterAbout> {
  const got = await store.get(t.client, "task", t.askedIn ?? t.askerTask);
  // unread is not "no task": the matter waits
  if (!got.ok && got.code !== "not-found") {
    throw new Error(`the talk's task: ${got.message}`);
  }
  const task = got.ok ? got.record : undefined;
  return { matter: t.id, period: task?.period, on: t.turns[0]?.at,
    service: CHANNEL[t.channel] ?? t.service ?? (task
      ? marketingServiceOf(task.artifact as MarketingArtifactId)
      : undefined) };
}
