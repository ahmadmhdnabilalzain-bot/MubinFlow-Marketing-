// A closed ads order never keeps spending (LEDGER 4un, 4rw): when the
// order is closed (the 30-day close, or the order's own flag) every
// campaign the machine started is paused at once, each once, and the
// client is told in plain words. The only change made is a pause; a
// pause that fails is tried again on the next pass, and the order
// stays on the list until every started campaign is paused.
import {
  COLL, MAX_TRIES, ORDERS, type AdsOrderRecord, type AdsState,
} from "./ads-core";
import { RUN, readLast, type RunState } from "./ads-run";
import { queueClientMessage } from "./client-messages";
import type { Words } from "./ads-order-texts";
import type { AdsPlatform, AdsPorts } from "./ads-ports";
import type { JobEnv, JobRan } from "./jobs";

export const CLOSED = "ads-closed";
export type ClosedRecord = { at: string; paused: AdsPlatform[];
  /** Platforms read a last time (or given up on after MAX_TRIES). */
  read?: AdsPlatform[]; tries?: number };

/** What the client hears when a closed order's ads are paused. */
export const closedWords = (): Words => ({
  en: "Your ads order is closed, so we paused every ad that was "
    + "running. Nothing more is spent. Nothing starts again unless you "
    + "ask us for a new one.",
  ar: "تم إغلاق طلب الإعلانات، فأوقفنا كل إعلان كان يعمل. لن يُصرف "
    + "أي مبلغ آخر. لن يبدأ شيء من جديد إلا إذا طلبتم منا طلباً جديداً." });

/** Pauses what still runs on one closed order, reads it a last time
 * and tells the client; null when the order is open, never started a
 * campaign, or has nothing left to do. A campaign the daily run already
 * paused is not paused again. */
export async function pauseClosed(e: JobEnv, p: AdsPorts, client: string,
  order: string, at: string): Promise<JobRan | null> {
  const key = `${client}/${order}`, job = `ads-close:${order}`;
  const rec = await e.records.get<AdsOrderRecord>(ORDERS, key);
  if (!rec) return null;
  const shut = rec.closed === true
    || (await p.order.config(client, order)).closed === true;
  const s = await e.records.get<AdsState>(COLL, key);
  if (!shut || !s) return null;
  const done = await e.records.get<ClosedRecord>(CLOSED, key)
    ?? { at, paused: [] };
  const all = Object.keys(s.launched) as AdsPlatform[];
  const todo = all.filter((x) => !done.paused.includes(x));
  const unread = all.filter((x) => !(done.read ?? []).includes(x));
  if (todo.length === 0 && unread.length === 0) return null;
  const ran = (await e.records.get<RunState>(RUN, key))?.paused ?? {};
  try {
    for (const x of todo) {
      if (!(x in ran)) await p.run.pause(client, order, x,
        s.built[x]!.campaignId);
      done.paused.push(x);
      await e.records.put(CLOSED, key, done);
    }
  } catch { return { job, slot: "closed", state: "retrying" }; }
  await queueClientMessage(e, { client, key: `ads/${order}/closed`,
    kind: "stage", at, ...closedWords() });
  return lastRead(e, p, { client, order, at, key, job }, s, done, unread);
}

/** The last read of a closed order's campaigns, a few tries at most. */
async function lastRead(e: JobEnv, p: AdsPorts, w: { client: string;
  order: string; at: string; key: string; job: string }, s: AdsState,
done: ClosedRecord, unread: AdsPlatform[]): Promise<JobRan> {
  const ok = await readLast(e, p, w.client, w.order, w.at, s, unread);
  done.read = [...(done.read ?? []), ...ok];
  const left = unread.filter((x) => !ok.includes(x));
  if (left.length > 0) done.tries = (done.tries ?? 0) + 1;
  const gaveUp = left.length > 0 && (done.tries ?? 0) >= MAX_TRIES;
  if (gaveUp) done.read.push(...left);
  await e.records.put(CLOSED, w.key, done);
  return { job: w.job, slot: "closed", state: left.length === 0 ? "done"
    : gaveUp ? "gave-up" : "retrying" };
}

/** Every closed ads order of a client, paused where it still runs. */
export async function adsCloseJobs(e: JobEnv, p: AdsPorts, client: string,
  at: string): Promise<JobRan[]> {
  const out: JobRan[] = [];
  for (const order of await p.order.orders(client)) {
    const ran = await pauseClosed(e, p, client, order, at);
    if (ran) out.push(ran);
  }
  return out;
}
