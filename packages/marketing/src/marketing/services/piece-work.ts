// Which order a piece's work belongs to. A calendar's slot id is given
// once per client, for ever (toolhost-calendar.ts), but records filed
// before that rule may share one. So every join of a slot to its signed
// work, export, post, attempt or render checks the order too: the job
// number, and the period where there is no job. The order that named an
// id first keeps the plain piece; any later one has a piece of its own.
import type { MarketingClientChange } from "@payroll/contract";
import { marketingPeriodHas } from "@payroll/contract";
import { marketingGulfDay } from "./period-at";
import type { MarketingStore, MarketingStoreOps } from "../ports";
import { marketingKeyedId } from "./common";
import { marketingUnreadNote } from "./talks-read";
import { marketingAskOrder, marketingOrderSaid, marketingOrdersOf,
  marketingRowsOf, marketingSameOrder, marketingWorkTag,
  type MarketingWork } from "./order-of";

export { marketingWorkTag, type MarketingWork };

/** The one spelling of a calendar slot's key: with hyphens. */
export const marketingSlotKey = (id: string): string =>
  id.replace(/_/g, "-");

/** An order that names a key, and the day it first did. */
export type MarketingKeyWork = MarketingWork & { date: string };

type Named = { key?: string | undefined; jobNumber?: string | undefined;
  period?: string | undefined; body: unknown;
  envelope: { artifact: string; date: string } };

function names(d: Named, key: string): boolean {
  if (d.key !== undefined && marketingSlotKey(d.key) === key) return true;
  if (d.envelope.artifact !== "content-calendar") return false;
  const slots = (d.body as { postSlots?: { id?: unknown }[] }).postSlots;
  return (slots ?? []).some((s) =>
    marketingSlotKey(String(s.id)) === key);
}

/** The orders whose documents name `key`, the first namer first. */
export async function marketingKeyWorks(ops: MarketingStoreOps,
  client: string, key: string): Promise<MarketingKeyWork[]> {
  const want = marketingSlotKey(key);
  // a look in passing: a failure is noted, and a success says nothing of
  // the reads other work could not make
  const l = await ops.list(client, "document",
    (d) => names(d as Named, want));
  // unread, the order cannot be told: the step stops
  if (!l.ok) throw new Error(marketingUnreadNote(client,
    "the document records").why);
  const at = (w: MarketingKeyWork) => `${w.date}/${marketingWorkTag(w)}`;
  const all = l.records.map((r) => r.record as unknown as Named)
    .map((d) => ({ jobNumber: d.jobNumber, period: d.period,
      date: d.envelope.date }))
    .sort((a, b) => at(a).localeCompare(at(b)));
  // one calendar is one order: a calendar with no job beside another
  // order's of its month is not that order
  const cals = l.records.map((r) => r.record).filter((d) =>
    d.envelope.artifact === "content-calendar");
  const two = new Set(cals.filter((d) => !d.jobNumber && cals.some((x) =>
    x.jobNumber && x.period === d.period)).map((d) => d.period));
  return marketingOrdersOf(all, (w) => two.has(w.period));
}

/** The key the piece records of one order's `key` are filed under: the
 * key itself for the order that named it first, else one of its own. */
export async function marketingPieceKeyIn(ops: MarketingStoreOps,
  client: string, key: string, work: MarketingWork): Promise<string> {
  const named = await marketingKeyWorks(ops, client, key);
  const [first] = named;
  return !first || marketingSameOrder(first, work, named) === "yes" ? key
    : `${key}~${marketingWorkTag(work)}`;
}

/** The id of a calendar slot's post for one order. A post already
 * stored under the plain id stays its own order's. */
export async function marketingPostIdFor(ops: MarketingStoreOps,
  client: string, cal: MarketingWork, slot: { id: string;
    platform: string }): Promise<string> {
  const plain = marketingKeyedId("post", client, slot.id, slot.platform);
  const have = await ops.get(client, "post", plain);
  if (!have.ok && have.code !== "not-found") {
    throw new Error(`post: ${have.message}`);
  }
  const job = have.ok ? have.record.jobNumber : undefined;
  if (job && job === cal.jobNumber) return plain;
  // two calendars naming a slot are two posts, whatever is on record
  const l = await ops.list(client, "document", (d) =>
    d.envelope.artifact === "content-calendar" && names(d as Named,
      marketingSlotKey(slot.id)));
  if (!l.ok) throw new Error(marketingUnreadNote(client,
    "the document records").why);
  const theirs = new Set(l.records.map((r) => r.record.jobNumber ?? ""));
  if (have.ok && theirs.size > 1 && (job !== undefined || theirs.has(""))) {
    return job === cal.jobNumber ? plain : marketingKeyedId("post", client,
      slot.id, slot.platform, marketingWorkTag(cal));
  }
  const key = await marketingPieceKeyIn(ops, client, slot.id, cal);
  const own = key === slot.id
    && (!job || !cal.jobNumber);
  return own ? plain : marketingKeyedId("post", client, slot.id,
    slot.platform, marketingWorkTag(cal));
}

/** What is filed for this period, or for none: a later month of an ads
 * order never passes on an earlier month's documents. */
export const marketingThisPeriod = <T extends MarketingWork>(rows: T[],
  period: string | undefined): T[] => rows.filter((r) => !r.period
  || !period || r.period === period);

/** The rows that are of `work`'s order, among those that name `key` (or,
 * for work with no id, among these rows). Where none can be told, the
 * account manager is asked in one row, and the answer settles it. */
export async function marketingMine<T extends MarketingWork>(
  ops: MarketingStoreOps, client: string, key: string | undefined,
  rows: readonly T[], work: MarketingWork,
  ask: { subject?: string; at?: string } = {}): Promise<T[]> {
  const told = work.jobNumber && rows.every((r) => r.jobNumber);
  const named = key === undefined || told ? marketingOrdersOf<MarketingWork>(
    rows) : await marketingKeyWorks(ops, client, key);
  const { mine, unknown } = marketingRowsOf(rows, work, named);
  if (unknown.length === 0) return mine;
  const subject = ask.subject
    ?? `order ${key ?? "work"} ${marketingWorkTag(work)}`.trim();
  const store = ops as unknown as MarketingStore;
  const said = await marketingOrderSaid(store, client, subject);
  if (said !== undefined) {
    return [...mine, ...unknown.filter((r) => work.jobNumber
      ? said === work.jobNumber : r.jobNumber === said)];
  }
  if (mine.length === 0 && !await marketingAskOrder(store, client, subject,
    named.map(marketingWorkTag), ask.at ?? new Date(0).toISOString())) {
    throw new Error(`nobody could be asked which order ${subject} is of`);
  }
  return mine;
}

/** The order a returned part is of: its post's, where a post sent it
 * back, else its own period. */
export async function marketingChangeWork(
  ops: Pick<MarketingStoreOps, "get">, c: MarketingClientChange,
  period?: string | undefined): Promise<MarketingWork> {
  if (c.about.type === "piece") {
    const post = await ops.get(c.client, "post", c.about.post);
    if (post.ok && post.record.jobNumber) {
      return { jobNumber: post.record.jobNumber, period };
    }
  }
  return { period };
}

/** The order a post is of: its job, or for one with none the period of
 * the calendar that names its slot and holds its due day. */
export async function marketingPostWork(
  r: Pick<MarketingStoreOps, "list">, client: string,
  post: { jobNumber?: string | undefined; dueAt: string },
  slot: string): Promise<MarketingWork> {
  if (post.jobNumber) return { jobNumber: post.jobNumber };
  const day = marketingGulfDay(post.dueAt);
  const l = await r.list(client, "document", (d) =>
    d.envelope.artifact === "content-calendar" && d.period !== undefined
    && marketingPeriodHas(d.period, day) && names(d, marketingSlotKey(slot)));
  const period = l.ok ? l.records[0]?.record.period : undefined;
  return period === undefined ? {} : { period };
}
