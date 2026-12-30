// A read of a talk, a task or a document answers one of three things:
// the record, none on file, unread. A failed read is never "none": its
// caller holds, says what could not be read and is asked again by the
// clock. The count of failures is kept in the store, by client and by
// what is read; at the third the account manager has one row, which
// closes by itself at the next good read and reopens on a new outage.
import { HELD_TO } from "../../../../../tools/lib/held-to.mjs";
import type {
  MarketingCollection, MarketingRecordOf, MarketingStore,
  MarketingStoreOps,
} from "../ports";
import { marketingKeyedId } from "./common";
import {
  marketingHeldAlarm, marketingHeldOver, MARKETING_UNREAD,
} from "./talks-held";
import { MARKETING_OPENING } from "./orchestrator-opening";

export type MarketingKept<T> =
  | { is: "found"; record: T; version: number }
  | { is: "none" }
  | { is: "unread"; why: string };
export type MarketingKeptAll<T> =
  | { is: "found"; records: { record: T; version: number }[] }
  | { is: "unread"; why: string };

/** The failures in a row before a person is told. */
const TOLD_AT = 3;
/** The longest subject an alarm may hold. */
const SUBJECT = 80;
/** By client: failures not yet written down, and reads that answered
 * since the last telling. Emptied at each telling. */
const lost = new Map<string, Map<string, number>>();
const good = new Map<string, Set<string>>();

const sentence = (what: string) => `${what} could not be read`;
const subjectOf = (client: string, what: string) => {
  const words = `${MARKETING_UNREAD}${what}`;
  return words.length <= SUBJECT ? words
    : `${MARKETING_UNREAD}${marketingKeyedId("read", client, what)}`;
};

/** Counts a failure of `what`; its answer says so in words. */
export function marketingUnreadNote(client: string, what: string) {
  const mine = lost.get(client) ?? new Map<string, number>();
  lost.set(client, mine.set(what, (mine.get(what) ?? 0) + 1));
  good.get(client)?.delete(what);
  return { is: "unread" as const, why: sentence(what) };
}

/** `what` answered: its count and its row end at the next telling. */
export function marketingReadGood(client: string, what: string) {
  lost.get(client)?.delete(what);
  good.set(client, (good.get(client) ?? new Set<string>()).add(what));
}

export async function marketingKept<C extends MarketingCollection>(
  ops: Pick<MarketingStoreOps, "get">, client: string, collection: C,
  key: string): Promise<MarketingKept<MarketingRecordOf<C>>> {
  const what = `the ${collection} record ${key}`;
  const got = await ops.get(client, collection, key);
  if (got.ok && got.record) {
    marketingReadGood(client, what);
    return { is: "found", record: got.record, version: got.version };
  }
  if (!got.ok && got.code === "not-found") {
    marketingReadGood(client, what);
    return { is: "none" };
  }
  return marketingUnreadNote(client, what);
}

/** A read that failed, for a caller with no third answer of its own. */
export class MarketingUnread extends Error {}

/** The record, or none; an unread one is thrown, never none. */
export async function marketingKeptOrThrow<C extends MarketingCollection>(
  ops: Pick<MarketingStoreOps, "get">, client: string, collection: C,
  key: string): Promise<MarketingRecordOf<C> | undefined> {
  const got = await marketingKept(ops, client, collection, key);
  if (got.is === "unread") throw new MarketingUnread(got.why);
  return got.is === "found" ? got.record : undefined;
}

export async function marketingKeptAll<C extends MarketingCollection>(
  ops: Pick<MarketingStoreOps, "list">, client: string, collection: C,
  filter?: (r: MarketingRecordOf<C>) => boolean):
  Promise<MarketingKeptAll<MarketingRecordOf<C>>> {
  const what = `the ${collection} records`;
  const got = await ops.list(client, collection, filter);
  if (!got.ok || !got.records) return marketingUnreadNote(client, what);
  marketingReadGood(client, what);
  return { is: "found", records: got.records };
}

/** The row itself. A store that takes none is the service's to tell:
 * the throw goes down its fault road, to the operator. */
async function row(store: MarketingStore, client: string, what: string,
  at: string, since?: string) {
  // each outage says its own start, so an answered row opens on the next
  const began = since === undefined ? "" : ` since ${since}`;
  if (!await marketingHeldAlarm(store, client, subjectOf(client, what),
    sentence(what),
    `${sentence(what)}, again and again${began}; the work holds`, at,
    "run", HELD_TO)) {
    throw new Error(`nobody could be told that ${sentence(what)}`);
  }
}

/** Adds `n` failures to the count, in one write; the count now and when
 * it began, or null where the store would not keep it. */
async function counted(store: MarketingStore, client: string,
  what: string, n: number, at: string):
  Promise<{ count: number; since: string } | null> {
  const id = subjectOf(client, what);
  const done = await store.transaction(client, async (tx) => {
    const had = await tx.get(client, "read-fault", id);
    if (!had.ok && had.code !== "not-found") return had;
    const count = (had.ok ? had.record.count : 0) + n;
    const since = had.ok ? had.record.since : at;
    const next = { client, id, what, count, since, at };
    const w = had.ok
      ? await tx.replace(client, "read-fault", next, had.version)
      : await tx.create(client, "read-fault", next);
    return w.ok ? { ok: true as const, count, since } : w;
  });
  return done.ok ? { count: done.count, since: done.since } : null;
}

/** The counts of reads that answer again end, and their rows close. */
async function ended(store: MarketingStore, client: string, at: string) {
  const answered = good.get(client);
  if (!answered?.size) return;
  const l = await store.list(client, "read-fault",
    (r) => answered.has(r.what));
  // unread: kept for the next telling
  if (!l.ok) return;
  for (const { record, version } of l.records) {
    if (!await marketingHeldOver(store, client, record.id,
      "it was read again", at)) return;
    await store.remove(client, "read-fault", record.id, version);
  }
  good.delete(client);
}

/** What a talk's row says of the reads that fail now: what cannot be
 * read and what to do, so that one cause has one row. */
export async function marketingUnreadSaid(store: MarketingStoreOps,
  client: string): Promise<string> {
  const l = await store.list(client, "read-fault",
    (r) => !r.id.startsWith(MARKETING_OPENING));
  return l.ok ? l.records.map((r) => `; ${sentence(r.record.what)}: `
    + "it moves once that can be read").join("") : "";
}

/** A failing read has its own row, unless a talk's open row already
 * says it; when that row closes and the read still fails, its own row
 * stands again. */
async function oneRow(store: MarketingStore, client: string, at: string,
  only: (what: string) => boolean) {
  const [faults, talks] = await Promise.all([
    store.list(client, "read-fault", (r) => r.count >= TOLD_AT),
    store.list(client, "alarm", (a) => a.kind === "talk-held"
      && a.closedAt === undefined && a.answer === undefined
      && !a.subject.startsWith(MARKETING_UNREAD))]);
  // unread here too: the next telling asks again
  if (!faults.ok || !talks.ok) return;
  for (const { record } of faults.records) {
    if (!only(record.what)) continue;
    const said = talks.records.some((a) =>
      a.record.figures.includes(sentence(record.what)));
    if (!said) await row(store, client, record.what, at, record.since);
    else await marketingHeldOver(store, client, record.id,
      "a talk's row says it", at);
  }
}

/** Writes down what failed and what answered since the last telling,
 * with one row for each cause that has failed three times in a row, or
 * whose count the store will not keep. Called outside any transaction:
 * a refused step would take the row with it. */
export async function marketingUnreadTell(store: MarketingStore,
  client: string, at: string, only = (_what: string) => true):
  Promise<void> {
  await ended(store, client, at);
  for (const [what, n] of lost.get(client) ?? []) {
    if (!only(what)) continue;
    const kept = await counted(store, client, what, n, at);
    if (kept !== null) lost.get(client)!.delete(what);
    else await row(store, client, what, at);
  }
  await oneRow(store, client, at, only);
}

/** For tests: as a process that has just started. */
export const marketingUnreadForget = () => { lost.clear(); good.clear(); };
