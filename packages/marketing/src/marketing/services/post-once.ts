// One slot of a client, on one day and channel, is posted once, by the
// order running then (LEDGER 4kg walk: a closed order, two side by
// side, a calendar with no job beside the order's own).
import type { MarketingPost, MarketingStoredDocument }
  from "@payroll/contract";
import type { MarketingStore, MarketingStoreOps } from "../ports";
import { marketingEndedOrders } from "./client-orders";
import { marketingGulfDay } from "./period-at";
import { marketingSlotKey } from "./piece-work";
import { marketingActsOf } from "./records-act";
import { marketingHeldOver } from "./talks-held";
import { marketingUnreadNote } from "./talks-read";

type Doc = MarketingStoredDocument;
type Slot = { id: string; slot: string; platform: string };
const HOUR = 3_600_000;

/** When a slot is due, from its local time. */
export const marketingSlotDue = (t: string) => new Date(
  Date.parse(`${t.replace(" ", "T")}:00Z`) - 4 * HOUR).toISOString();

const sent = (p: MarketingPost) => p.state === "public"
  || p.state === "publishing" || p.platformPostId !== undefined;

async function postsOf(s: Pick<MarketingStoreOps, "list">,
  client: string) {
  const l = await s.list(client, "post");
  // unread is never "nothing was posted": the step stops
  if (!l.ok) {
    throw new Error(marketingUnreadNote(client, "the post records").why);
  }
  return l.records.map((r) => r.record);
}

const holds = (cal: Doc, slot: Slot) => ((cal.body as
  { postSlots?: Slot[] }).postSlots ?? []).some((x) =>
  marketingSlotKey(x.id) === marketingSlotKey(slot.id)
  && x.platform === slot.platform
  && x.slot.slice(0, 10) === slot.slot.slice(0, 10));

/** Whether this calendar may make a post for this slot at all. */
export async function marketingMayMake(s: Pick<MarketingStoreOps, "list">,
  client: string, cal: Doc, cals: readonly Doc[], slot: Slot):
  Promise<boolean> {
  const orders = await marketingEndedOrders(s, client);
  if (cal.jobNumber && orders.ended.has(cal.jobNumber)) return false;
  // the one order's own calendar stands in place of one with no job
  if (!cal.jobNumber && orders.only
    && cals.some((c) => c.jobNumber && holds(c, slot))) {
    return false;
  }
  const earlier = orders.before(cal.jobNumber);
  if (!earlier.size) return true;
  const day = marketingGulfDay(marketingSlotDue(slot.slot));
  return !(await postsOf(s, client)).some((p) => p.platform
    === slot.platform && sent(p) && earlier.has(p.jobNumber ?? "")
    && marketingGulfDay(p.dueAt) === day);
}

/** Another post of that day and channel that already carries one of
 * these files: a file is posted once. A post of this calendar's other
 * slots (`beside`) is another piece, and never counts. */
export async function marketingPostedWith(
  s: Pick<MarketingStoreOps, "list">, client: string, id: string,
  post: MarketingPost, beside: () => Promise<ReadonlySet<string>>):
  Promise<MarketingPost | undefined> {
  if (!post.media.length) return undefined;
  const { ended } = await marketingEndedOrders(s, client);
  const day = marketingGulfDay(post.dueAt);
  const same = (await postsOf(s, client)).filter((p) => p.id !== id
    && p.platform === post.platform && p.state !== "removed"
    && (sent(p) || !ended.has(p.jobNumber ?? ""))
    && marketingGulfDay(p.dueAt) === day
    && p.media.some((f) => post.media.includes(f)));
  if (!same.length) return undefined;
  const other = await beside();
  return same.find((p) => !other.has(p.id));
}

/** A question about an export is over once its file is in a post. */
export async function marketingExportRowsOver(store: MarketingStore,
  client: string, at: string): Promise<void> {
  const l = await store.list(client, "alarm", (a) =>
    a.closedAt === undefined && a.subject.startsWith("order export "));
  if (!l.ok || !l.records.length) return;
  const files = new Set((await postsOf(store, client))
    .flatMap((p) => p.media));
  for (const { record: row } of l.records) {
    const [, , piece, n] = row.subject.split(" ");
    const act = (await marketingActsOf(store, client, piece!))
      .find((a) => a.n === Number(n));
    if (act?.file !== undefined && files.has(act.file)) {
      await marketingHeldOver(store, client, row.subject,
        "its piece is posted", at);
    }
  }
}

const MAKING = ["queued", "running", "failed"];

/** Whether the host still holds a finishing job of a piece's key, queued
 * or running, for the order: its file is yet to come. */
export type MarketingFinishing = (client: string, key: string,
  jobNumber: string | undefined) => Promise<boolean>;

/** Whether the task that makes this slot's piece, and so exports its
 * file, is still open, or a finishing job of it is: a file on its way is
 * nobody's to be told of. Unread counts as open; the next pass asks
 * again. */
export async function marketingStillMaking(
  s: Pick<MarketingStoreOps, "list">, client: string, cal: Doc,
  slot: Slot, finishing?: MarketingFinishing): Promise<boolean> {
  const key = marketingSlotKey(slot.id);
  if (await finishing?.(client, key, cal.jobNumber)) return true;
  const l = await s.list(client, "task", (t) => t.key === key
    && /^(design|video)-deliverable$/.test(t.artifact)
    && ["start", "submit"].includes(t.step) && MAKING.includes(t.state)
    && (t.jobNumber === undefined || cal.jobNumber === undefined
      || t.jobNumber === cal.jobNumber));
  return !l.ok || l.records.length > 0;
}
