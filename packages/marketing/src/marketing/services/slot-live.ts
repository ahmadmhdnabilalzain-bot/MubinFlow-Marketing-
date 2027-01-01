// A calendar's live slots: its rows less those the client wants gone,
// which keep their number and say pulled. Whatever decides work, a
// purchase, a post or a row about one reads the slots through here, so a
// pulled slot is as a dropped row. Nothing kept is destroyed: set back,
// it is used as it is.
import type {
  MarketingConsult as Talk, MarketingStoredDocument as Doc,
} from "@payroll/contract";
import type { MarketingStore, MarketingStoreOps } from "../ports";
import { marketingClientRow } from "./consent-row";
import { marketingPostIdFor, marketingSlotKey } from "./piece-work";
import { marketingHeldOver } from "./talks-held";

export const MARKETING_PULLED = "held: this slot is no longer in its "
  + "calendar: nothing is made or bought for it: end your run";

type Slot = { id: string; platform: string };
type Cal = { jobNumber?: string | undefined; period?: string | undefined;
  envelope: { artifact: string; version: number }; body: unknown };
type Of = { jobNumber?: string | undefined; period?: string | undefined };
type Body = { postSlots?: Slot[];
  postAssetsAndApprovals?: { id: string; publishStatus?: string }[] };

const same = (a: string | undefined, b: string | undefined) =>
  !a || !b || a === b;

/** The order's and month's calendars, the newest first. */
const calendarsOf = (docs: readonly Cal[], of: Of) => docs.filter((d) =>
  d.envelope.artifact === "content-calendar"
  && same(d.jobNumber, of.jobNumber) && same(d.period, of.period))
  .sort((a, b) => (b.period ?? "").localeCompare(a.period ?? "")
    || b.envelope.version - a.envelope.version);

const slotsOf = (d: Cal | undefined) => (d?.body as Body | undefined)
  ?.postSlots ?? [];
const named = (d: Cal | undefined, key: string) => slotsOf(d)
  .some((x) => marketingSlotKey(x.id) === key);

/** `cal`'s rows less those the newest version says are pulled. */
export function marketingLiveSlots<S extends { id: string } = Slot>(
  cal: Cal, docs: readonly Cal[]): S[] {
  const newest = calendarsOf(docs, cal)[0] ?? cal;
  const pulled = new Set(((newest.body as Body).postAssetsAndApprovals ?? [])
    .filter((r) => r.publishStatus === "pulled")
    .map((r) => marketingSlotKey(r.id)));
  return (slotsOf(cal) as unknown as S[])
    .filter((x) => !pulled.has(marketingSlotKey(x.id)));
}

/** The calendar's body with its live slots alone. */
export function marketingLiveBody<B>(cal: Cal & { body: B },
  docs: readonly Cal[]): B {
  return { ...(cal.body as object),
    postSlots: marketingLiveSlots(cal, docs) } as B;
}

/** True where a calendar of the order and month named `key` and the
 * newest of them has it no longer live: pulled, or its row dropped. A
 * key no calendar names is not a slot's, and is never gone. */
export function marketingSlotGone(docs: readonly Cal[], key: string,
  of: Of): boolean {
  const want = marketingSlotKey(key);
  const first = calendarsOf(docs, of).find((d) => named(d, want));
  if (!first) return false;
  const newest = calendarsOf(docs, { jobNumber: of.jobNumber
    ?? first.jobNumber, period: first.period })[0]!;
  return !marketingLiveSlots(newest, docs)
    .some((x) => marketingSlotKey(x.id) === want);
}

/** The client's calendars. Unread is never "nothing is gone". */
async function calendars(ops: Pick<MarketingStoreOps, "list">,
  client: string) {
  const l = await ops.list(client, "document",
    (d) => d.envelope.artifact === "content-calendar");
  if (!l.ok) throw new Error(`the calendars are unread: ${l.message}`);
  return l.records.map((r) => r.record);
}

export async function marketingSlotGoneIn(
  ops: Pick<MarketingStoreOps, "list">, client: string, key: string,
  of: Of): Promise<boolean> {
  return marketingSlotGone(await calendars(ops, client), key, of);
}

/** The talks about one slot, where that slot is gone: they wait with
 * their post. A talk about two slots, or none, is not one of them. */
export async function marketingGoneTalks(
  ops: Pick<MarketingStoreOps, "list">, client: string,
  talks: readonly Talk[]): Promise<Set<string>> {
  const out = new Set<string>();
  const docs = await calendars(ops, client);
  const ids = new Set(talks.flatMap((t) => [t.askerTask, t.consultTask]));
  const tasks = await ops.list(client, "task", (t) => ids.has(t.id));
  if (!tasks.ok) throw new Error(`the tasks are unread: ${tasks.message}`);
  const byId = new Map(tasks.records.map((r) => [r.record.id, r.record]));
  for (const t of talks) {
    const about = new Map<string, Of>();
    for (const one of [byId.get(t.askerTask), byId.get(t.consultTask),
      t.piece ? { key: t.piece, jobNumber: t.jobNumber } : undefined]) {
      const key = one?.key && marketingSlotKey(one.key);
      if (key && docs.some((d) => named(d, key))) about.set(key, one!);
    }
    const [only, ...more] = [...about];
    if (only && !more.length && marketingSlotGone(docs, ...only)) out.add(t.id);
  }
  return out;
}

/** A gone slot's waiting rows close: nothing of it is awaited. A post
 * the platform already has, not yet out, is one row for our team. */
export async function marketingPulledRows(store: MarketingStore,
  client: string, cal: Doc, slot: { id: string; platform: string },
  at: string): Promise<void> {
  const id = await marketingPostIdFor(store, client, cal, slot as never);
  for (const kind of ["unsigned", "export", "order", "twin"]) {
    await marketingHeldOver(store, client, `${kind} ${id}`,
      "the slot is no longer in the calendar", at);
  }
  const post = await store.get(client, "post", id);
  if (post.ok && ["scheduled", "publishing"].includes(post.record.state)) {
    await marketingClientRow(store, client, `pulled ${id}`, "A dropped slot's "
      + "post is already with the platform: take it down there.", at);
  }
}
