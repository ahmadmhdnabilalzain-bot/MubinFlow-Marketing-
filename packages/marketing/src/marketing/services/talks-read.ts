// A read of a talk, a task or a document answers one of three things:
// found, none on file, or unreadable. A failed read is never "none":
// its caller holds, says what could not be read and is asked again by
// the clock. The account manager has one row after the third failure.
import type {
  MarketingCollection, MarketingRecordOf, MarketingStore,
  MarketingStoreOps,
} from "../ports";
import { marketingKeyedId } from "./common";
import { marketingHeldAlarm, MARKETING_UNREAD } from "./talks-held";

export type MarketingKept<T> =
  | { is: "found"; record: T; version: number }
  | { is: "none" }
  | { is: "unreadable"; why: string };
export type MarketingKeptAll<T> =
  | { is: "found"; records: { record: T; version: number }[] }
  | { is: "unreadable"; why: string };

/** The failures in a row before a person is told. */
const TOLD_AT = 3;
/** Reads that fail now, by client: how often in a row. */
const failing = new Map<string, Map<string, number>>();

/** The longest subject an alarm may hold. */
const SUBJECT = 80;

const sentence = (what: string) => `${what} could not be read`;

function failed(client: string, what: string) {
  const mine = failing.get(client) ?? new Map<string, number>();
  failing.set(client, mine.set(what, (mine.get(what) ?? 0) + 1));
  return { is: "unreadable" as const, why: sentence(what) };
}
const subject = (client: string, what: string) => {
  const words = `${MARKETING_UNREAD}${what}`;
  return words.length <= SUBJECT ? words
    : `${MARKETING_UNREAD}${marketingKeyedId("read", client, what)}`;
};
const answered = (client: string, what: string) =>
  failing.get(client)?.delete(what);

export async function marketingKept<C extends MarketingCollection>(
  ops: Pick<MarketingStoreOps, "get">, client: string, collection: C,
  key: string): Promise<MarketingKept<MarketingRecordOf<C>>> {
  const what = `the ${collection} record ${key}`;
  const got = await ops.get(client, collection, key);
  if (got.ok && got.record) {
    answered(client, what);
    return { is: "found", record: got.record, version: got.version };
  }
  if (!got.ok && got.code === "not-found") {
    answered(client, what);
    return { is: "none" };
  }
  return failed(client, what);
}

export async function marketingKeptAll<C extends MarketingCollection>(
  ops: Pick<MarketingStoreOps, "list">, client: string, collection: C,
  filter?: (r: MarketingRecordOf<C>) => boolean):
  Promise<MarketingKeptAll<MarketingRecordOf<C>>> {
  const what = `the ${collection} records`;
  const got = await ops.list(client, collection, filter);
  if (!got.ok || !got.records) return failed(client, what);
  answered(client, what);
  return { is: "found", records: got.records };
}

/** One row for each read that has failed three times in a row. A row
 * that could not be written is tried at the next call. Called outside
 * any transaction: a refused step would take the row with it. */
export async function marketingUnreadTell(store: MarketingStore,
  client: string, at: string): Promise<void> {
  for (const [what, n] of failing.get(client) ?? []) {
    if (n < TOLD_AT) continue;
    const told = await marketingHeldAlarm(store, client,
      subject(client, what), sentence(what),
      `${sentence(what)}, ${n} times in a row; the work holds`, at);
    if (!told) console.error(`talk: nobody was told that ${sentence(what)}`);
  }
}

/** For tests: the count is the process's. */
export const marketingUnreadForget = () => failing.clear();
