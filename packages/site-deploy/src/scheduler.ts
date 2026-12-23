// The scheduler (LEDGER 4qp, 4qt, 4qz): one entry point that, each run,
// takes every client's timed work forward by itself: the follow-up
// tick (30- and 90-day "no host yet" reminders), the clean-up of saved
// hosting logins, the live checks that
// are due on their retry schedule, and the hand-over of queued client
// messages to the send channel. Nothing waits on a person. Running it
// twice in a row does nothing the second time: reminders are queued
// once, a check not yet due is skipped, a passed check is never run
// again, and a message with a sent record is never handed on again.
// Everything it files carries the actor {kind: "system"}.
import {
  marketingOk, marketingSendQueued, marketingFollowUpTick,
  type MarketingJobEnv, type MarketingSendChannel,
} from "@payroll/marketing/marketing";
import type { Http } from "./http";
import type { FileLiveInput } from "./live-file";
import { runAutoLiveCheck, type LiveNotice } from "./live-auto";
import type { Resolver } from "./resolve-check";
import { runOrderRules, type OrderWatch } from "./scheduler-orders";

/** The small store the scheduler keeps its own state in. */
export interface SchedulerRecords {
  get<T>(collection: string, key: string): Promise<T | undefined>;
  put(collection: string, key: string, value: unknown): Promise<void>;
  /** Every record of a collection; absent: no worker messages are
   * handed on. */
  list?<T>(collection: string): Promise<{ key: string; value: T }[]>;
}

/** Where one site's live check stands. */
export type LiveState = { client: string; job: string; domain: string;
  /** Runs so far; the next run is attempt `attempt`. */
  attempt: number; lastRunAt?: string;
  /** Not before this instant; absent once passed or spent. */
  nextAt?: string; passed: boolean; spent: boolean };

export type SchedulerDeps = {
  env: MarketingJobEnv; records: SchedulerRecords;
  channel: MarketingSendChannel;
  /** The client's sign-in e-mail; null when it is not known. */
  emailOf(client: string): Promise<string | null>;
  /** The clients to walk. */
  clients(): Promise<string[]>;
  /** What the live check compares for a job, or null when the build
   * is not there to compare. */
  liveInput(client: string, job: string, domain: string):
  Promise<FileLiveInput | null>;
  http: Http; resolver: Resolver;
  /** The orders that wait on the client (4rg, 4rm); absent: none. */
  orders?: OrderWatch;
  /** Destroys the client's saved hosting logins that have run out
   * (4np); gives the jobs it ended. Absent: the host keeps none. */
  sweepLogins?(client: string): Promise<string[]>;
};

/** What one run did, for a log line. */
export type SchedulerReport = { at: string;
  clients: { client: string; reminders: string[];
    live: { job: string; ran: boolean; passed: boolean; why?: string }[];
    orders: string[]; cleaned: string[];
    sent: string[]; held: string[]; problems: string[] }[] };

const COLLECTION = "live-state";
const key = (c: string, j: string) => `${c}/${j}`;

/** Queues the client's note once (the id is the job and the kind). */
async function queueNote(env: MarketingJobEnv, client: string, job: string,
  n: LiveNotice) {
  const id = `${job}/${n.kind}`;
  const made = await env.store.create(client, "client-message", {
    id, client, jobNumber: job, direction: "out", state: "queued",
    reason: n.kind === "live" ? "site-live" : "site-waiting",
    text: { en: n.en, ar: n.ar }, at: env.now() });
  return made.ok || made.code === "exists";
}

type LiveRan = SchedulerReport["clients"][number]["live"][number];

/** The state after a run: passed, waiting for its next try, or spent. */
function after(was: LiveState | undefined, base: Omit<LiveState,
  "attempt" | "passed" | "spent">, at: string, passed: boolean,
retryInMs: number | null, told: boolean): LiveState {
  const attempt = (was?.attempt ?? 0) + 1;
  // a note that could not be queued is tried again by the next run
  if (!told) return { ...base, attempt, lastRunAt: at, passed: false,
    spent: false, nextAt: at };
  return { ...base, attempt, lastRunAt: at, passed,
    spent: !passed && retryInMs === null,
    ...(!passed && retryInMs !== null ? { nextAt: new Date(
      Date.parse(at) + retryInMs).toISOString() } : {}) };
}

async function liveOne(d: SchedulerDeps, client: string, job: string,
  domain: string): Promise<LiveRan> {
  const at = d.env.now();
  const was = await d.records.get<LiveState>(COLLECTION, key(client, job));
  if (was?.passed || was?.spent) return { job, ran: false,
    passed: was.passed, why: was.passed ? "live" : "schedule spent" };
  if (was?.nextAt !== undefined && was.nextAt > at) {
    return { job, ran: false, passed: false, why: "not due" };
  }
  const input = await d.liveInput(client, job, domain);
  if (input === null) return { job, ran: false, passed: false,
    why: "no build to compare" };
  let told = true;
  const r = await runAutoLiveCheck(d.env, client, input,
    { http: d.http, resolver: d.resolver, tell: async (n) => {
      told = await queueNote(d.env, client, job, n);
    } }, was?.attempt ?? 0);
  const passed = r.ok && r.passed;
  await d.records.put(COLLECTION, key(client, job), after(was,
    { client, job, domain }, at, passed, r.retryInMs, told));
  return { job, ran: true, passed, ...(r.ok ? {} : { why: r.code }) };
}

async function liveDue(d: SchedulerDeps, client: string) {
  const all = await d.env.store.list(client, "job-hosting");
  if (!all.ok) return marketingOk({ out: [] as LiveRan[] });
  const out: LiveRan[] = [];
  for (const { record: h } of all.records) {
    if (!h.domain) continue;
    out.push(await liveOne(d, client, h.jobNumber, h.domain));
  }
  return marketingOk({ out });
}

type WorkerNote = { client: string; en: string; ar: string };

/** The worker's own queued notes (stage changes, delays) go to the
 * channel too, once each: a `<key>` in `client-message-handed` marks
 * that. `client-message-sent` says the mail has gone: written here only
 * when the channel delivered it itself; a channel that queues it leaves
 * that to its own sender. No approval counts from a note not sent. */
async function handWorkerNotes(d: SchedulerDeps, client: string,
  c: { sent: string[]; held: string[] }) {
  const all = await d.records.list?.<WorkerNote>("client-message") ?? [];
  const to = await d.emailOf(client);
  for (const { key, value: m } of all) {
    if (m.client !== client
      || await d.records.get("client-message-handed", key)
      || await d.records.get("client-message-sent", key)) continue;
    if (to === null) { c.held.push(key); continue; }
    const r = await d.channel.send({ id: `note/${key}`, client, to,
      subject: "A note from your marketing team", en: m.en, ar: m.ar });
    if (!r.ok) { c.held.push(key); continue; }
    const at = { at: d.env.now() };
    await d.records.put("client-message-handed", key, at);
    if (r.delivered) await d.records.put("client-message-sent", key, at);
    c.sent.push(key);
  }
}

/** One run over every client. */
export async function runScheduler(d: SchedulerDeps):
  Promise<SchedulerReport> {
  const report: SchedulerReport = { at: d.env.now(), clients: [] };
  for (const client of await d.clients()) {
    const c: SchedulerReport["clients"][number] = { client,
      reminders: [], live: [], orders: [], cleaned: [], sent: [],
      held: [], problems: [] };
    report.clients.push(c);
    // on its own: a fault here or later must not stop the other
    try { c.cleaned = await d.sweepLogins?.(client) ?? []; }
    catch (x) { c.problems.push(String((x as Error)?.message ?? x)); }
    try {
      const f = await marketingFollowUpTick(d.env, client);
      if (f.ok) c.reminders = f.queued; else c.problems.push(f.message);
      const l = await liveDue(d, client);
      if (l.ok) c.live = l.out;
      if (d.orders) c.orders = await runOrderRules(d.env, client,
        d.orders, d.records);
      const s = await marketingSendQueued(d.env, client, d.channel,
        d.emailOf);
      if (s.ok) { c.sent = s.sent; c.held = s.held; }
      else c.problems.push(s.message);
      await handWorkerNotes(d, client, c);
    } catch (x) {
      c.problems.push(String((x as Error)?.message ?? x));
    }
  }
  return report;
}
