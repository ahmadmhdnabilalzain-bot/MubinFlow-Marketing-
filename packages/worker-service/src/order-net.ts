// The net below every single mend: an order that is not delivered and not
// ended, that nothing moves by itself and no clock wakes, has at least one
// open row. Where it has none, one is filed for the account manager, and
// closed when the order moves. Read from the order machines' own records.
import {
  marketingHeldAlarm, marketingHeldOver, marketingShown,
} from "@payroll/marketing/marketing";
import { MAX_TRIES, type AdsState } from "./ads-core";
import { logError } from "./error-log";
import type { JobEnv, JobState } from "./jobs";
import type { OrderRecord } from "./order-kind";
import type { SocialRecord } from "./social-order-types";

/** What an order stands on: the pieces missing, or null where it moves. */
type Standing = (rec: never, at: string) => string[] | null;

/** A wait on our side shorter than this passes by itself. */
const LASTS_MS = 60 * 60_000;

/** A held piece nobody is asked about is made again by nothing; while
 * another piece moves or waits on the client, the order is not still. */
const social = (r: SocialRecord): string[] | null => {
  if (r.done || r.delivered || r.closed) return null;
  const dead = r.pieces.filter((p) => p.status === "held"
    && (p.check === "unprepared" || p.check === "returned")
    && !p.talkHeld?.length);
  if (dead.length === 0 || r.talkHeld?.length) return null;
  const moves = r.pieces.some((p) => !dead.includes(p)
    && p.status !== "approved");
  return moves ? null : dead.map((p) => p.id);
};

const website = (r: OrderRecord, at: string): string[] | null => {
  if (r.done || r.closed || r.held?.some((h) => h.clock)) return null;
  const who = r.waiting?.who;
  if (who !== "team" && who !== "owner") return null;
  return Date.parse(at) - Date.parse(r.since) < LASTS_MS ? null : [r.step];
};

const ads = (r: AdsState): string[] | null =>
  (r.failures[r.step] ?? 0) >= MAX_TRIES ? [r.step] : null;

/** A job that keeps failing at one place is not one that runs by itself:
 * it goes on by its own clock, and after three somebody is told. */
async function failing(e: JobEnv, client: string, order: string) {
  const states = await e.records.list<JobState>("job-state", `${client}/`);
  return states.map((s) => s.value).find((s) => s.job.endsWith(`:${order}`)
    && s.state !== "done" && (s.failures ?? 0) >= 3);
}

/** Search, logo and schedule orders keep other shapes: not netted. */
const KINDS: Record<string, Standing> = { "social-order": social,
  "website-order": website, "ads-order": ads };

const subjectOf = (order: string) => `stands-still ${order}`;
const names = (text: string, order: string) =>
  text.split(/[^\w-]+/).includes(order);

/** True where somebody is already asked about this order. */
async function asked(e: JobEnv, client: string, order: string) {
  const store = e.host.ports.store;
  // an ads ask stands past its answer, until its own maker closes it
  const alarms = await store.list(client, "alarm", (a) => !a.closedAt
    && (!a.answer || a.subject.startsWith("ads-ask ")));
  // unread rows are not "no rows": the next tick looks again
  if (!alarms.ok) return true;
  if (alarms.records.some(({ record: a }) =>
    a.subject !== subjectOf(order)
    && names(`${a.subject} ${a.figures}`, order))) return true;
  const queued = await e.records.list<{ order?: string; client?: string;
    status?: string }>("senior-queue");
  return queued.some(({ value: q }) => q.client === client
    && q.order === order && q.status === "open");
}

const still = (order: string, missing: string[]) => `order ${order} `
  + `stands still: missing ${missing.join(", ")}. Make what is missing or `
  + "end the order; nothing here runs by itself.";

async function one(e: JobEnv, client: string, order: string,
  said: string | null, at: string) {
  const store = e.host.ports.store;
  if (said === null || await asked(e, client, order)) {
    await marketingHeldOver(store, client, subjectOf(order),
      "the order moved on", at);
    return;
  }
  await marketingHeldAlarm(store, client, subjectOf(order),
    `order ${order}`, marketingShown(said, 400), at, "run", undefined,
    "step-stuck");
}

/** The words of the row of an order, or null where nobody is needed. */
async function words(e: JobEnv, client: string, order: string,
  rec: { done?: boolean; closed?: boolean }, standing: Standing,
  at: string) {
  if (rec.done || rec.closed) return null;
  const job = await failing(e, client, order);
  if (job) {
    return `order ${order}: the job ${job.job} failed ${job.failures} times `
      + `at ${job.slot}: ${job.lastError ?? "no reason given"}`;
  }
  const missing = standing(rec as never, at);
  return missing === null ? null : still(order, missing);
}

/** Run at every tick, after the order machines had their turn. */
export async function orderNet(e: JobEnv, client: string, at: string) {
  for (const [collection, standing] of Object.entries(KINDS)) {
    for (const { key, value } of await e.records.list(collection,
      `${client}/`)) {
      const order = key.slice(client.length + 1);
      await words(e, client, order, value as never, standing, at)
        .then((said) => one(e, client, order, said, at))
        .catch((x: unknown) =>
          logError(x, { client, job: "order-net", ts: at }));
    }
  }
}
