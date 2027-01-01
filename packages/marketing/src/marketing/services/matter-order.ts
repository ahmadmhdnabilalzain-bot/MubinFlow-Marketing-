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
import { marketingClientOrders, marketingRunning } from "./client-orders";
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

type Job = { number: string; order?: string | undefined;
  kind?: string | undefined };
type Order = { id: string; job?: string; service?: string | undefined;
  from?: string | undefined; to?: string | undefined };

/** The paid orders among those the records name, each by its job. */
async function paid(store: MarketingStore, client: string,
  jobs: readonly Job[], named: ReadonlySet<string>): Promise<Order[]> {
  const signups = await store.list(client, "signup-order");
  if (!signups.ok) throw new Error(`the orders: ${signups.message}`);
  const rows = await marketingClientOrders(store, client);
  const chats = await store.list(client, "intake-chat");
  if (!chats.ok) throw new Error(`the orders' chats: ${chats.message}`);
  return [...named].flatMap((id): Order[] => {
    const own = signups.records.find((r) => r.record.id === id)?.record;
    if (own && own.state !== "paid") return [];
    const job = jobs.find((j) => j.order === id);
    const chat = chats.records.find((r) => r.record.order === id)?.record;
    const service = own?.service ?? chat?.service
      ?? marketingOrderService(job?.kind);
    // no job, no window: bought again, it is over
    if (!job) return own?.replacedBy ? [] : [{ id, service }];
    const row = rows.find((r) => r.jobNumber === job.number);
    return row ? [{ id, job: job.number, service, from: row.from,
      to: row.to }] : [];
  });
}

/** The order the team answered this matter's row with. */
async function answered(store: MarketingStore, client: string,
  subject: string, orders: readonly Order[]) {
  const said = await marketingOrderSaid(store, client, subject);
  return said === undefined ? undefined
    : orders.find((o) => o.job === said);
}

async function held(store: MarketingStore, client: string,
  subject: string, orders: readonly Order[]): Promise<Order> {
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

/** `of`: the matter's order; undefined where it is the client's as a
 * whole, or no order is paid. `count`: the orders there are. */
export async function marketingMatterOrder(store: MarketingStore,
  client: string, jobs: readonly Job[], named: ReadonlySet<string>,
  about: MarketingMatterAbout): Promise<{ count: number; of?: string }> {
  const all = await paid(store, client, jobs, named);
  const day = marketingDubaiDay(about.on ?? new Date().toISOString());
  const at = about.period ?? `${day}-1d`;
  const running = marketingRunning(all, at) as Order[];
  const live = running.length ? running : all;
  const service = marketingOrderService(about.service);
  const of = (set: readonly Order[]) => set.filter((o) =>
    !service || !o.service || o.service === service);
  // none of its service running: one of its service that ran
  const mine = of(live).length ? of(live) : of(all);
  const count = all.length;
  if (mine.length === 1) return { count, of: mine[0]!.id };
  const twice = new Set(mine.map((o) => o.service)).size < mine.length;
  if (!twice) return { count };
  const subject = `which order ${about.matter ?? service ?? "a matter"}`;
  return { count, of: (await held(store, client, subject, mine)).id };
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
  const task = got.ok ? got.record : undefined;
  return { matter: t.id, period: task?.period, on: t.turns[0]?.at,
    service: CHANNEL[t.channel] ?? t.service ?? (task
      ? marketingServiceOf(task.artifact as MarketingArtifactId)
      : undefined) };
}
