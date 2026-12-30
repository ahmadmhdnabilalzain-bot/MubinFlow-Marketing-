// A closed ads order never keeps spending (LEDGER 4un, 5di): when the
// order is closed (the 30-day close, or the order's own flag) every
// campaign the machine started is paused at once, each once, and the
// client is told in plain words. The only change made is a pause; a
// pause that fails is tried again on the next pass, and the order
// stays on the list until every started campaign is paused.
import {
  COLL, MAX_TRIES, ORDERS, type AdsOrderRecord, type AdsState,
} from "./ads-core";
import { readLast } from "./ads-run";
import {
  countsLive, settleOrder, syncLaunched, want,
} from "./ads-switch";
import { budgetClosed, closedRaise, raisedAfterClose } from "./ads-budget-row";
import { queueClientMessage } from "./client-messages";
import { lastUnreadWords } from "./ads-mend-words";
import { dueAfter } from "./order-held";
import { PLATFORM_NAMES } from "./platform-names";
import { clearMatter, fileMatter } from "./team-matter";
import { adsLine } from "./ads-lines";
import type { Words } from "./ads-order-texts";
import type { AdsPlatform, AdsPorts } from "./ads-ports";
import type { JobEnv, JobRan } from "./jobs";

export const CLOSED = "ads-closed";
export type ClosedRecord = { at: string; paused: AdsPlatform[];
  /** The lowest month's budget seen since the order closed. */
  lowest?: number;
  /** Platforms read a last time: only those the figures came from. */
  read?: AdsPlatform[]; tries?: number;
  /** While some cannot be read: since when, the last try, and whether
   * the client and the team have been told. */
  unreadSince?: string; triedAt?: string; told?: true };
/** How long the missing figures are waited for before it is said. */
const SAID_AFTER_DAYS = 7;

/** What the client hears when a closed order's ads are paused. */
export const closedWords = (): Words => adsLine("ads-close.closed");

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
  for (const x of await syncLaunched(e, client, order, s)) {
    await want(e, client, order, x.built.campaignId,
      (w) => { w.holds.closed ??= at; });
  }
  const { all: now } = await settleOrder(e, p, client, order, at);
  const all = Object.keys(s.launched) as AdsPlatform[];
  const stopped = all.filter((x) => !now.some((w) => w.platform === x
    && countsLive(w)));
  const todo = all.filter((x) => !done.paused.includes(x));
  const unread = all.filter((x) => !(done.read ?? []).includes(x));
  const raise = s.plan
    ? await closedRaise(e, p, client, order, s.plan, done) : undefined;
  let carried = false;
  for (const x of all) {
    const mine = now.filter((w) => w.platform === x);
    if (mine.length && await budgetClosed(e, p, mine, at, raise)) {
      carried = true;
    }
  }
  await raisedAfterClose(e, client, order, carried ? undefined : raise, at);
  if (s.plan) await e.records.put(CLOSED, key, done);
  if (todo.length === 0 && unread.length === 0) return null;
  done.paused = [...new Set([...done.paused, ...stopped])];
  await e.records.put(CLOSED, key, done);
  // the switch has told the client and the team of what still runs
  if (stopped.length < all.length) {
    return { job, slot: "closed", state: "retrying" };
  }
  await queueClientMessage(e, { client, key: `ads/${order}/closed`,
    kind: "stage", at, ...closedWords() });
  return lastRead(e, p, { client, order, at, key, job }, s, done, unread);
}

/** The last read of a closed order's campaigns. One not read is never
 * written as read: it is tried again on the slow clock for as long as it
 * takes, and after a week the client is told which figures are missing. */
async function lastRead(e: JobEnv, p: AdsPorts, w: { client: string;
  order: string; at: string; key: string; job: string }, s: AdsState,
done: ClosedRecord, unread: AdsPlatform[]): Promise<JobRan> {
  // the first tries at each pass, then on the slow clock
  const slow = (done.tries ?? 0) - MAX_TRIES;
  const waits = slow >= 0 && Date.parse(w.at)
    - Date.parse(done.triedAt!) < dueAfter(slow) * 60_000;
  const ok = waits ? []
    : await readLast(e, p, w.client, w.order, w.at, s, unread);
  done.read = [...(done.read ?? []), ...ok];
  const left = unread.filter((x) => !ok.includes(x));
  const row = `${w.client}/${w.order}/ads-close/unread`;
  if (left.length === 0) await clearMatter(e, row);
  else if (!waits) {
    done.unreadSince ??= w.at;
    done.triedAt = w.at;
    done.tries = (done.tries ?? 0) + 1;
  }
  // by the third miss the team has its one row; the client hears only
  // what the closing report lacks, after a week
  if (left.length > 0 && !done.told && (done.tries ?? 0) >= MAX_TRIES) {
    await teamRow(e, w, row, `The closed order's last figures from ${
      names(left)} are not read yet. They are still being tried.`);
    if (Date.parse(w.at) - Date.parse(done.unreadSince!)
      >= SAID_AFTER_DAYS * 864e5) {
      await missing(e, w, left, row);
      done.told = true;
    }
  }
  await e.records.put(CLOSED, w.key, done);
  return { job: w.job, slot: "closed", state: left.length === 0 ? "done"
    : done.told ? "held" : "retrying",
    ...(left.length ? { why: `not read yet: ${left.join(", ")}` } : {}) };
}

const names = (xs: AdsPlatform[]) =>
  xs.map((x) => PLATFORM_NAMES[x].en).join(", ");

type Closed = { client: string; order: string; at: string };

const teamRow = (e: JobEnv, w: Closed, row: string, why: string) =>
  fileMatter(e, row, { seat: "ppc-specialist",
    client: w.client, order: w.order, kind: "ads-held",
    at: w.at, reasons: [why] });

/** Said plainly, once: which platforms' last figures are missing. */
async function missing(e: JobEnv, w: Closed, left: AdsPlatform[],
  row: string) {
  await queueClientMessage(e, { client: w.client, kind: "stage", at: w.at,
    key: `ads/${w.order}/closed-unread`, ...lastUnreadWords(names(left)) });
  await teamRow(e, w, row, `The closed order's last figures from ${
    names(left)} are not read and the client was told so. Read them in the `
    + "ad account.");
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
