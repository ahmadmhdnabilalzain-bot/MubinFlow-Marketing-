// Which order a piece's work belongs to. A calendar's slot id is given
// once per client, for ever (toolhost-calendar.ts), but records filed
// before that rule may share one. So every join of a slot to its signed
// work, export, post, attempt or render checks the order too: the job
// number, and the period where there is no job. The order that named an
// id first keeps the plain piece; any later one has a piece of its own.
import { marketingPeriodHas } from "@payroll/contract";
import { marketingGulfDay } from "./period-at";
import type { MarketingStoreOps } from "../ports";
import { marketingKeyedId } from "./common";
import { marketingUnreadNote } from "./talks-read";

export type MarketingWork = { jobNumber?: string | undefined;
  period?: string | undefined };

/** Whether two records are one order's work. What names neither a job
 * nor a period cannot be told apart, and is taken as the same. */
export function marketingSameWork(a: MarketingWork, b: MarketingWork):
  boolean {
  if (a.jobNumber && b.jobNumber) return a.jobNumber === b.jobNumber;
  return !a.period || !b.period || a.period === b.period;
}

export const marketingWorkTag = (w: MarketingWork): string =>
  w.jobNumber ?? w.period ?? "";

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
  // what names no job is one of the jobbed orders of its period
  const jobbed = all.filter((w) => w.jobNumber);
  return all.filter((w, i) => w.jobNumber
    ? jobbed.findIndex((x) => x.jobNumber === w.jobNumber)
      === jobbed.indexOf(w)
    : !jobbed.some((x) => marketingSameWork(x, w))
      && all.findIndex((x) => !x.jobNumber && marketingSameWork(x, w)) === i);
}

/** The key the piece records of one order's `key` are filed under: the
 * key itself for the order that named it first, else one of its own. */
export async function marketingPieceKeyIn(ops: MarketingStoreOps,
  client: string, key: string, work: MarketingWork): Promise<string> {
  const [first] = await marketingKeyWorks(ops, client, key);
  return !first || marketingSameWork(first, work) ? key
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
  const key = await marketingPieceKeyIn(ops, client, slot.id, cal);
  const own = key === slot.id
    && (!job || !cal.jobNumber);
  return own ? plain : marketingKeyedId("post", client, slot.id,
    slot.platform, marketingWorkTag(cal));
}

/** The rows of this period where it has any, else all: a later month of
 * one ads order reads its own signed documents under the same key. */
export function marketingOwnPeriod<T extends { period?: string | undefined }>(
  rows: T[], period: string | undefined): T[] {
  const own = rows.filter((r) => r.period === period);
  return own.length > 0 ? own : rows;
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
