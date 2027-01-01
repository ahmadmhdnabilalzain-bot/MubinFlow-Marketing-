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
import { marketingAskOrder, marketingClientOrders, marketingOrderSaid,
  marketingOrdersOf,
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
  return marketingOrdersOf(all);
}

/** The key the piece records of one order's `key` are filed under: the
 * key itself for the order that named it first, else one of its own. */
export async function marketingPieceKeyIn(ops: MarketingStoreOps,
  client: string, key: string, work: MarketingWork): Promise<string> {
  const [first] = await marketingKeyWorks(ops, client, key);
  const orders = await marketingClientOrders(ops, client);
  return !first || marketingSameOrder(first, work, orders) === "yes" ? key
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

type Versioned = MarketingWork & { envelope?: { version: number } };
const versionOf = (r: Versioned) => r.envelope?.version ?? 0;

/** The rows that are of `work`'s order, and the question where some
 * cannot be told: `ask` is filed by the caller. A newer version that
 * cannot be told is never passed over for an older one: none is taken. */
export async function marketingJudged<T extends MarketingWork>(
  ops: Pick<MarketingStoreOps, "get" | "list">, client: string,
  rows: readonly T[], work: MarketingWork, subject: string):
  Promise<{ mine: T[]; ask?: string[] }> {
  const orders = await marketingClientOrders(ops, client);
  const { mine, unknown } = marketingRowsOf(rows, work, orders);
  if (unknown.length === 0) return { mine };
  const said = await marketingOrderSaid(ops, client, subject)
    ?? await marketingSlotOrder(ops, client, unknown);
  if (said !== undefined) {
    // what names none is of the order the answer names
    const its = (w: MarketingWork) => w.jobNumber ?? said;
    return { mine: rows.filter((r) => mine.includes(r)
      || unknown.includes(r) && its(r) === its(work)) };
  }
  const top = Math.max(0, ...mine.map(versionOf));
  const newer = unknown.some((r) => versionOf(r) > top);
  if (mine.length > 0 && !newer) return { mine };
  const offered = [...orders, work, ...rows].flatMap((w) =>
    w.jobNumber ?? []);
  return { mine: newer ? [] : mine, ask: [...new Set(offered)].sort() };
}

/** The order of the calendar that holds the slot these pieces were made
 * for, where every calendar with that slot is of one order: nobody need
 * be asked. */
async function marketingSlotOrder(ops: Pick<MarketingStoreOps, "list">,
  client: string, pieces: readonly MarketingWork[]):
  Promise<string | undefined> {
  const made = pieces as readonly Partial<Named>[];
  const [key, ...more] = [...new Set(made.map((p) => p.envelope && p.key
    ? marketingSlotKey(p.key) : ""))];
  if (!key || more.length) return undefined;
  const l = await ops.list(client, "document", (d) =>
    d.envelope.artifact === "content-calendar" && names(d as Named, key));
  // unread, the order cannot be told: the step stops
  if (!l.ok) throw new Error(marketingUnreadNote(client,
    "the document records").why);
  const [job, ...others] = [...new Set(l.records.map((r) =>
    r.record.jobNumber))];
  return others.length ? undefined : job;
}

/** `marketingJudged`, the question filed in one row to the account
 * manager; the answer settles it. */
export async function marketingMine<T extends MarketingWork>(
  ops: MarketingStoreOps, client: string, key: string | undefined,
  rows: readonly T[], work: MarketingWork,
  ask: { subject?: string; at?: string } = {}): Promise<T[]> {
  const subject = ask.subject
    ?? `order ${key ?? "work"} ${marketingWorkTag(work)}`.trim();
  const got = await marketingJudged(ops, client, rows, work, subject);
  if (got.ask && !await marketingAskOrder(ops as unknown as MarketingStore,
    client, subject, got.ask, ask.at ?? new Date().toISOString())) {
    throw new Error(`nobody could be asked which order ${subject} is of`);
  }
  return got.mine;
}

/** The order a returned part is of: its post's, where a post sent it
 * back, else its own period. */
export async function marketingChangeWork(
  ops: Pick<MarketingStoreOps, "get" | "list">, c: MarketingClientChange,
  period?: string | undefined): Promise<MarketingWork> {
  if (c.about.type === "piece") {
    const post = await ops.get(c.client, "post", c.about.post);
    if (post.ok && post.record.jobNumber) {
      return { jobNumber: post.record.jobNumber, period };
    }
  }
  const about = c.about;
  if (about.type !== "document") return { period };
  // a document sent back carries its job, where one alone holds it
  const l = await ops.list(c.client, "document", (d) =>
    d.envelope.artifact === about.artifact && d.key === about.key
    && d.envelope.version === about.version
    && d.envelope.status === "changes-requested"
    && (!about.period || d.period === about.period));
  if (!l.ok) {
    throw new Error(marketingUnreadNote(c.client,
      "the document records").why);
  }
  const jobs = new Set(l.records.map((r) => r.record.jobNumber));
  const [jobNumber] = jobs;
  return jobs.size === 1 && jobNumber ? { jobNumber, period } : { period };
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
