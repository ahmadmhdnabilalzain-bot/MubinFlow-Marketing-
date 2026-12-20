// A closed ads order never keeps spending (LEDGER 4un, 4rw): when the
// order is closed (the 30-day close, or the order's own flag) every
// campaign the machine started is paused at once, each once, and the
// client is told in plain words. The only change made is a pause; a
// pause that fails is tried again on the next pass, and the order
// stays on the list until every started campaign is paused.
import {
  COLL, ORDERS, type AdsOrderRecord, type AdsState,
} from "./ads-core";
import { queueClientMessage } from "./client-messages";
import type { Words } from "./ads-order-texts";
import type { AdsPlatform, AdsPorts } from "./ads-ports";
import type { JobEnv, JobRan } from "./jobs";

export const CLOSED = "ads-closed";
export type ClosedRecord = { at: string; paused: AdsPlatform[] };

/** What the client hears when a closed order's ads are paused. */
export const closedWords = (): Words => ({
  en: "Your ads order is closed, so we paused every ad that was "
    + "running. Nothing more is spent. Nothing starts again unless you "
    + "ask us for a new one.",
  ar: "تم إغلاق طلب الإعلانات، فأوقفنا كل إعلان كان يعمل. لن يُصرف "
    + "أي مبلغ آخر. لن يبدأ شيء من جديد إلا إذا طلبتم منا طلباً جديداً." });

/** Pauses what still runs on one closed order; null when the order is
 * open, never started a campaign, or has nothing left to pause. */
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
  const todo = (Object.keys(s.launched) as AdsPlatform[])
    .filter((x) => !done.paused.includes(x));
  if (todo.length === 0) return null;
  try {
    for (const x of todo) {
      await p.run.pause(client, order, x, s.built[x]!.campaignId);
      done.paused.push(x);
      await e.records.put(CLOSED, key, done);
    }
  } catch { return { job, slot: "closed", state: "retrying" }; }
  await queueClientMessage(e, { client, key: `ads/${order}/closed`,
    kind: "stage", at, ...closedWords() });
  return { job, slot: "closed", state: "done" };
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
