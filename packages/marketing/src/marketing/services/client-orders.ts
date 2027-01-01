// A client's orders and when each runs: the one reader. A pick of a plan
// opens its job before any payment, so the job of a checkout that was
// never paid is no order. A monthly order runs its period; a site or a
// logo from its payment. A closed job, or an order bought again, ends.
import {
  MARKETING_PIECE_DOCUMENTS, MARKETING_SERVICES, MARKETING_SIGNUP_SERVICES,
  marketingOrderPlanKey, type MarketingSignupService,
} from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import { marketingPaidOrders } from "./paid-order";
import { marketingUnreadNote } from "./talks-read";

export type MarketingWork = { jobNumber?: string | undefined;
  period?: string | undefined };
/** `from` and `to` are days, both inside; absent is open. */
export type MarketingOrder = MarketingWork & {
  service?: string | undefined; from?: string | undefined;
  to?: string | undefined; paid?: string | undefined };

/** What is started once for each running order of a service; the ads
 * budget is of the paid ads order it is for. */
export const MARKETING_ORDER_STARTS:
  readonly (readonly [string, MarketingSignupService])[] = [
    ["content-calendar", "organic-social"],
    ["paid-media-plan", "paid-social"],
    ["budget-allocation", "paid-social"]];

const LISTS = MARKETING_SERVICES as unknown as readonly { id: string;
  partOf?: string; artifacts: readonly string[] }[];
const PIECES: readonly string[] =
  Object.values(MARKETING_PIECE_DOCUMENTS).flat();

/** The services sold whose steps make `artifact`, read from the step
 * lists: what a service lists, and for the pieces of a slot, each that
 * plans slots. None: the kind does not tell its service. */
export function marketingServicesMaking(artifact: string): string[] {
  const sold = MARKETING_ORDER_STARTS.find(([a]) => a === artifact);
  if (sold) return [sold[1]];
  return MARKETING_SIGNUP_SERVICES.filter((service) => {
    const own = LISTS.find((l) => l.id === service);
    const made = LISTS.filter((l) => l.id === service
      || l.id === own?.partOf).flatMap((l) => l.artifacts);
    return made.includes(artifact) || (PIECES.includes(artifact)
      && MARKETING_ORDER_STARTS.some(([a]) => made.includes(a)));
  });
}

/** When a job was closed, by its history: a note written later reopens
 * nothing, only a new opening does. Undefined while it is open. */
export function marketingClosedAt(events: readonly { seq: number;
  kind: string; at: string }[]): string | undefined {
  let closed: string | undefined;
  for (const e of [...events].sort((a, b) => a.seq - b.seq)) {
    if (e.kind === "closed") closed ??= e.at;
    else if (e.kind === "opened") closed = undefined;
  }
  return closed;
}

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

/** The orders that run on some day of `period` and are of one of
 * `services`; either unknown does not narrow. The service is narrowed
 * only where the kind of the piece tells it
 * (`marketingServicesMaking`). */
export function marketingRunning(orders: readonly MarketingOrder[],
  period: string | undefined,
  services?: string | readonly string[]): MarketingOrder[] {
  const at = marketingSpan(period);
  const of = typeof services === "string" ? [services] : services ?? [];
  return orders.filter((o) =>
    (!of.length || !o.service || of.includes(o.service))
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
    const closed = marketingClosedAt(h.records.map((r) => r.record)
      .filter((e) => e.jobNumber === job.number));
    let from = day(order?.paidAt), to: string | undefined;
    if (order?.service && MONTHLY.includes(order.service)) {
      const span = marketingSpan(marketingOrderPlanKey(order));
      from = span?.from;
      to = span?.to;
    }
    if (closed) to = earlier(to, day(closed));
    const next = order?.replacedBy === undefined ? undefined
      : paid.get(order.replacedBy);
    if (next?.state === "paid" && next.paidAt) {
      to = earlier(to, shift(day(next.paidAt)!, -1));
    }
    return [{ jobNumber: job.number, service: order?.service, from, to,
      paid: order?.paidAt ?? job.openedAt }];
  });
}

export type MarketingJobRef = { number: string;
  order?: string | undefined; kind?: string | undefined };
export type MarketingNamedOrder = { id: string; job?: string;
  service?: string | undefined; from?: string | undefined;
  to?: string | undefined };

/** The paid orders among those the records name, each by its job; one
 * with none yet is told by its record or its intake chat. `serviceOf`
 * reads a job's kind as a service. */
export async function marketingNamedOrders(
  store: Pick<MarketingStoreOps, "list">, client: string,
  jobs: readonly MarketingJobRef[], named: ReadonlySet<string>,
  serviceOf: (kind: string | undefined) => string | undefined):
  Promise<MarketingNamedOrder[]> {
  const signups = await store.list(client, "signup-order");
  if (!signups.ok) throw new Error(`the orders: ${signups.message}`);
  const rows = await marketingClientOrders(store, client);
  const chats = await store.list(client, "intake-chat");
  if (!chats.ok) throw new Error(`the orders' chats: ${chats.message}`);
  return [...named].flatMap((id): MarketingNamedOrder[] => {
    const own = signups.records.find((r) => r.record.id === id)?.record;
    if (own && own.state !== "paid") return [];
    const job = jobs.find((j) => j.order === id);
    const chat = chats.records.find((r) => r.record.order === id)?.record;
    const service = own?.service ?? chat?.service ?? serviceOf(job?.kind);
    // no job, no window: bought again, it is over
    if (!job) return own?.replacedBy ? [] : [{ id, service }];
    const row = rows.find((r) => r.jobNumber === job.number);
    return row ? [{ id, job: job.number, service, from: row.from,
      to: row.to }] : [];
  });
}

/** The paid orders of a period, not bought again, each with its job where
 * one names it; null where they cannot be read. */
export async function marketingServiceOrders(
  store: Pick<MarketingStoreOps, "list">, client: string,
  of: { period: string; service?: MarketingSignupService }):
  Promise<{ id: string; job: string | undefined; closed: boolean }[]
    | null> {
  const paid = await marketingPaidOrders(store, client, of);
  const jobs = await store.list(client, "job");
  const h = await store.list(client, "job-history");
  if (paid === null || !jobs.ok || !h.ok) return null;
  return paid.map((o) => {
    const job = jobs.records.find((j) => j.record.order === o.id)
      ?.record.number;
    return { id: o.id, job, closed: marketingClosedAt(h.records
      .map((r) => r.record).filter((e) => e.jobNumber === job)) !== undefined };
  });
}

/** The jobs whose order makes and sends nothing more: closed, or bought
 * again. `before`: those of them a job's own order came after. */
export async function marketingEndedOrders(
  store: Pick<MarketingStoreOps, "list">, client: string) {
  const jobs = await store.list(client, "job");
  const o = await store.list(client, "signup-order");
  const h = await store.list(client, "job-history");
  if (!jobs.ok || !o.ok || !h.ok) {
    throw new Error(marketingUnreadNote(client, "the orders").why);
  }
  const orders = new Map(o.records.map((r) => [r.record.id, r.record]));
  const rows = jobs.records.map(({ record: job }) => {
    const order = job.order === undefined ? undefined
      : orders.get(job.order);
    const closed = marketingClosedAt(h.records.map((r) => r.record)
      .filter((e) => e.jobNumber === job.number));
    const next = order?.replacedBy !== undefined
      && orders.get(order.replacedBy)?.state === "paid"
      ? order.replacedBy : undefined;
    return { job: job.number as string, order, closed, next };
  });
  const over = rows.filter((r) => r.closed || r.next);
  return {
    /** The client has one job: a calendar with none can only be its. */
    only: rows.length === 1,
    ended: new Set(over.map((r) => r.job)) as ReadonlySet<string>,
    before(job: string | undefined): ReadonlySet<string> {
      const mine = rows.find((r) => r.job === job)?.order;
      return new Set(over.filter((r) => mine && (r.next === mine.id
        || (r.closed !== undefined && r.closed <= (mine.paidAt ?? ""))))
        .map((r) => r.job));
    },
  };
}
