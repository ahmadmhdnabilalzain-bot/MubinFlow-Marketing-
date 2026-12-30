// Runs the jobs that come by the clock for one client. A job is held by
// a lease of its own (one holder at a time across processes), its state
// is a record the console reads, a failure is tried again after a
// growing wait, and the third failure goes to the auto-triage seat.
import { untilFree } from "../../../tools/lib/file-lock.mjs";
import { delayMatter, wordsOf, delayed, delayHeld, delayPassed }
  from "./delay-lines";
import { closeAnswered } from "./order-close";
import { dueAfter } from "./order-held";
import { randomUUID } from "node:crypto";
import {
  changeMark, recordStops, restMinutes, talkAnswered, WEEK_AT,
  unchanged,
} from "./stops";
import { triage, triageKey, triageMatter }
  from "./triage";
import { clearMatter, readBackMatter, freed, spendMark, stoppedMatter }
  from "./team-matter";
import { logError } from "./error-log";
import { isSilence } from "../../../tools/lib/seat-silence.mjs";
import { isReading, notRead, SLOW_MINUTES, watchReading }
  from "./readings";
import { portMatters } from "./port-matters";
import { approvedPieces } from "./approved-job";
import { recordPacing, weeklyPacing } from "./pacing-steps";
import { localOf } from "./clock-time";
import { fileChannelFigures } from "./client-memory";
import { logoJobs } from "./logo-ports";
import { scheduleJobs } from "./schedule-order";
import { ADS_JOBS } from "./ads-jobs";
import { socialOrderJobs } from "./social-order";
import { insightsJobs } from "./social-insights";
import { orderJobs } from "./website-order";
import { searchJobs } from "./search-jobs";
import {
  dueSlot, JOBS, postReadyAt, yesterdayOf, type JobRow,
} from "./jobs-table";
import type { ServiceRecords } from "./records";
import { rulesOf } from "./silence";
import type { ServiceSettings } from "./settings";
import type { HeldRow, JobPorts, JobResult, ServiceHost }
  from "./types";

/** One job's state for one client, as the console reads it. */
export type JobState = {
  job: string; client: string; slot: string; failures: number;
  doneSlot?: string; nextTryAt?: string; lastRunAt?: string;
  lastError?: string; lastOk?: string; reported?: boolean;
  /** What stood when a stopped job last failed (stops.ts). */
  mark?: string;
  /** Times running a seat of this slot gave no answer. */
  silent?: number; silentSince?: string;
  /** Since when the reading of this slot has failed (readings.ts). */
  failingSince?: string;
  state: "done" | "retrying" | "not-connected" | "gave-up" | "held";
  /** A fault sent back to its maker still stands (triage.ts). */
  unmended?: true;
};

/** What a pass over the jobs did, for the heartbeat. */
export type JobRan = { job: string; slot: string;
  state: JobState["state"] | "waiting-client" | "waiting-time" | "held"
    | "parked";
  /** Why, when it gave up. */
  why?: string };

export type JobEnv = {
  host: ServiceHost; ports: JobPorts; records: ServiceRecords;
  settings: ServiceSettings; owner: string;
  /** A client whose paid work reaches no machine yet (4cg). */
  locked?: (client: string) => Promise<boolean>;
};

export const key = (client: string, slot: string) => `${client}/${slot}`;

async function attempt(e: JobEnv, row: JobRow, client: string,
  slot: string, at: string, zone: string): Promise<JobResult> {
  try {
    if (row.id === "read-day") return await eachPlatform(e, client, at,
      zone);
    if (row.id === "pacing-watch") return await pacingWatch(e, client, at,
      zone);
    if (row.id === "pacing-week") {
      await weeklyPacing(e, client, slot, at);
      return { ok: true };
    }
    if (row.id === "trend-watch") {
      return await e.ports.startTrendWatch(client, slot);
    }
    if (row.id === "voice-watch") {
      return e.ports.watchVoices ? await e.ports.watchVoices(client, slot)
        : { ok: false, code: "not-connected", message: "the voice check "
          + "is off: this host has no ElevenLabs key" };
    }
    if (row.id === "rival-study") {
      return await e.ports.refreshRivals(client, slot);
    }
    if (row.id === "disk-clean") {
      return e.ports.cleanDisk ? await e.ports.cleanDisk(client, slot)
        : { ok: false, code: "not-connected", message: "the pod's disk "
          + "has no storage connected" };
    }
    return { ok: false, code: "failed", message: `no reader for ${row.id}` };
  } catch (x) {
    // a lock's refusal is no failure: it is waited out, not put in words
    if ((x as { lockWait?: boolean }).lockWait) throw x;
    return failed(x);
  }
}

function failed(x: unknown): JobResult {
  const message = String((x as Error)?.message ?? x);
  // a held door is held wherever it is thrown; it carries its row
  const held = (x as { held?: unknown } | undefined)?.held;
  if (!held) return { ok: false, code: codeOf(x), message };
  return { ok: false, code: "held", message,
    held: typeof held === "object" ? [held as HeldRow] : [] };
}

async function pacingWatch(e: JobEnv, client: string, at: string,
  zone: string): Promise<JobResult> {
  if (!e.ports.pacing) return { ok: false, code: "not-connected",
    message: "no pacing watch is joined on this host" };
  const today = localOf(at, zone).date;
  const read = await e.ports.pacing(client, today);
  // one source: the record's figures are the dashboard's own days
  for (const c of read.channels) {
    await fileChannelFigures(e.records, client, c.period, c.channel,
      c.metrics);
  }
  const n = await recordPacing(e, client, read.records, at);
  return { ok: true, note: `${n} corrective step(s) added` };
}

async function eachPlatform(e: JobEnv, client: string, at: string,
  zone: string): Promise<JobResult> {
  const day = yesterdayOf(at, zone);
  const all = await e.ports.platforms(client);
  if (all.length === 0) return { ok: false, code: "not-connected",
    message: "no platform is linked" };
  const bad: string[] = [];
  let other = false;
  for (const p of all) {
    const r = await e.ports.readDay(client, p, day);
    if (!r.ok) {
      bad.push(`${p}: ${r.message}`);
      other = other || r.code !== "not-connected";
    }
  }
  if (bad.length === 0) return { ok: true, note: `day ${day}` };
  return { ok: false, code: other ? "failed" : "not-connected",
    message: bad.join("; ") };
}

/** What a thrown error says of the run (tools/lib/seat-silence.mjs). */
function codeOf(x: unknown) {
  if (isSilence(x)) return "no-answer" as const;
  return (x as { account?: boolean } | undefined)?.account
    ? "account" as const : "failed" as const;
}

/** The state after a result: done, waiting to retry, or given up. An
 * order's step (`again`) is never closed by giving up: it rests and is
 * tried again, or the order would wait for a person for good. */
function settle(e: JobEnv, was: JobState | undefined, base: JobState,
  r: JobResult, at: string, again: boolean): JobState {
  if (r.ok) return { ...base, failures: 0, doneSlot: base.slot,
    lastOk: at, state: "done" };
  // held is no failure: it counts none and sets no next try
  if (r.code === "held") {
    return { ...base, failures: 0, lastError: r.message, state: "held" };
  }
  // silence is neither a failure nor a reason to give up
  if (r.code === "no-answer") {
    const same = was?.slot === base.slot ? was : undefined;
    const n = same?.silent ?? 0;
    const since = same?.silentSince ?? at;
    // counted from the first silence; a late run does not make one up
    const due = after(since, dueAfter(n));
    return { ...base, failures: was?.failures ?? 0, silent: n + 1,
      silentSince: since, lastError: r.message,
      nextTryAt: due > at ? due : after(at, dueAfter(0)),
      state: "retrying" };
  }
  if (r.code === "not-connected") {
    // a tool of ours that is missing may be back at any moment
    const wait = r.message.startsWith("missing-tool") ? 0.5
      : e.settings.retryMinutes[0]!;
    return { ...base, failures: was?.failures ?? 0, lastError:
      `not connected: ${r.message}`, nextTryAt: after(at, wait),
    state: "not-connected" };
  }
  // key or credit refused: no try is counted, the team is told at once
  if (r.code === "account") {
    return { ...base, failures: was?.failures ?? 0, lastError: r.message,
      nextTryAt: after(at, restMinutes(Infinity)), state: "gave-up" };
  }
  const failures = (was?.slot === base.slot ? was.failures : 0) + 1;
  const wait = e.settings.retryMinutes[Math.min(failures - 1,
    e.settings.retryMinutes.length - 1)]!;
  if (isReading(base.job)) {
    const since = was?.slot === base.slot ? was.failingSince ?? at : at;
    return { ...base, failures, failingSince: since, lastError: r.message,
      nextTryAt: after(at, failures < 3 ? wait : SLOW_MINUTES),
      state: "retrying" };
  }
  if (failures >= 3) return { ...base, failures, lastError: r.message,
    state: "gave-up", ...(again ? { nextTryAt:
      after(at, restMinutes(failures - 3)) } : { doneSlot: base.slot }) };
  return { ...base, failures, lastError: r.message,
      nextTryAt: after(at, wait), state: "retrying" };
}

const after = (at: string, minutes: number) =>
  new Date(Date.parse(at) + minutes * 60_000).toISOString();

/** The third failure is triaged; each later one says how the step
 * stands, and the one place for delay lines decides what is heard. */
async function report(e: JobEnv, client: string, s: JobState,
  at: string) {
  if (s.failures === 3) await triage(e, client, s, at);
  else if (s.failures > 3) {
    const week = s.failures >= WEEK_AT;
    await delayed(e, client, {
      matter: delayMatter(s.job, s.slot), at, again: true,
      what: wordsOf(s.job),
      ...(week || !s.nextTryAt ? { team: true } : {}) });
  }
}

/** Keeps the job's lease while it works: a made step can take far
 * longer than the lease, and a lapsed one is taken by another runner. */
function renewing(e: JobEnv, client: string, purpose: string,
  owner = e.owner) {
  const ttlSeconds = e.settings.leaseSeconds;
  // a renewal that fails, or throws, never ends the work it keeps
  const renew = async () => e.host.ports.store.renewRunLease(e.host.run,
    client, { owner, ttlSeconds, purpose });
  return setInterval(() => { void renew().catch(() => undefined); },
    ttlSeconds * 1000 / 3);
}

/** An order job under a lease of the client's: the worker and the runner
 * both run these, and the one that finds it held passes by. A holder
 * that died is passed over once its lease lapses. The owner is this
 * pass's own, so two passes of one process do not share it. */
async function oneHolder(e: JobEnv, client: string, purpose: string,
  work: () => Promise<JobRan[]>): Promise<JobRan[]> {
  // a whole uuid: a store takes 80 characters, and a name is never cut
  const owner = randomUUID();
  const lease = await e.host.ports.store.acquireRunLease(e.host.run,
    client, { owner, ttlSeconds: e.settings.leaseSeconds, purpose });
  if (!lease.ok) return [];
  const beat = renewing(e, client, purpose, owner);
  try { return await work(); } finally {
    clearInterval(beat);
    await e.host.ports.store.releaseRunLease(e.host.run, client,
      { owner, purpose });
  }
}

/** Runs one job's slot under its lease; null when it is not due, or
 * another process holds it. `free`: the slot spends nothing. */
export async function runSlot(e: JobEnv, row: JobRow, client: string,
  slot: string, name: string, at: string, zone: string, work?: () =>
  Promise<JobResult>, free?: boolean): Promise<JobRan | null> {
  const was = await e.records.get<JobState>("job-state", key(client, name));
  if (was?.doneSlot === slot) return null;
  // a new slot (a newer build) does not sit out the old one's rest
  const rests = was === undefined || was.slot === slot
    || (was.state !== "gave-up" && !isReading(name));
  // an answered talk, or the matter marked done, ends the rest
  const woken = was?.nextTryAt !== undefined
    && await talkAnswered(e, client, was.lastRunAt ?? "",
      row.every === "order" ? name.split(":")[1] : undefined);
  const answered = woken || (was?.nextTryAt !== undefined
    && was.state === "gave-up" && await freed(e,
    triageKey(client, name, slot)));
  if (!answered && rests && was?.nextTryAt !== undefined
    && was.nextTryAt > at) {
    return null;
  }
  if (!answered && !free && was?.state === "gave-up" && was.slot === slot
    && await unchanged(e, client, was)) {
    // asked again in a week, at no cost
    await e.records.put("job-state", key(client, name),
      { ...was, nextTryAt: after(at, restMinutes(Infinity)) });
    return null;
  }
  const lease = await e.host.ports.store.acquireRunLease(e.host.run,
    client, { owner: e.owner, ttlSeconds: e.settings.leaseSeconds,
      purpose: `job-${row.id}` });
  if (!lease.ok) return null;
  const beat = renewing(e, client, `job-${row.id}`);
  try {
    const again = await e.records.get<JobState>("job-state",
      key(client, name));
    if (again?.doneSlot === slot) return null;
    if (again && again.slot !== slot) await notRead(e, again, at);
    if (again?.state === "gave-up") {
      await spendMark(e, triageKey(client, name, slot), at);
    }
    // a killed server's lock is waited out here, the lease kept: no try
    const r = await untilFree(() => work ? work()
      : attempt(e, row, client, slot, at, zone)).catch(failed);
    const next = settle(e, again, { job: name, client, slot,
      failures: again?.failures ?? 0, lastRunAt: at, state: "retrying" },
    r, at, row.every === "order");
    if (!r.ok && "unmended" in r) next.unmended = true;
    // the try an answer bought failed where it stood: the one row says so
    if (woken && next.state === "gave-up") {
      next.lastError = `the last answer did not help: ${next.lastError}`;
    }
    if (next.state === "gave-up") next.mark = await changeMark(e, client);
    await e.records.put("job-state", key(client, name), next);
    await readBackMatter(e, next, again, at);
    await watchReading(e, next, again, at);
    if (next.state === "held" && row.every === "order") {
      await delayHeld(e, client, delayMatter(name, slot), at);
    }
    if (next.state === "done") {
      await delayPassed(e, client, delayMatter(name, slot), at);
    }
    // an order's step ran: the answered rows of its runs are over
    const order = name.split(":")[1];
    if (next.state === "done" && row.every === "order" && order) {
      await closeAnswered(e, client, order, at, slot.split(":")[1]);
    }
    if (next.state === "gave-up") {
      if (r.ok === false && r.code === "account") {
        await triage(e, client, next, at);
      } else await report(e, client, next, at);
    }
    // failed again after it was marked done: a new matter
    if (next.state === "gave-up" && next.failures > 3) {
      await triageMatter(e, client, next, at);
    }
    // it works again: the matter filed when it gave up is cleared
    // a later day's run says nothing of the day that failed
    if (next.state === "done" && again && again.failures >= 3
      && (again.slot === slot || row.every === "order")) {
      await clearMatter(e, `${client}/triage/${again.job}/${again.slot}`);
    }
    return { job: name, slot, state: next.state,
      ...(next.state !== "done" && next.lastError
        ? { why: next.lastError } : {}) };
  } finally {
    clearInterval(beat);
    await e.host.ports.store.releaseRunLease(e.host.run, client,
      { owner: e.owner, purpose: `job-${row.id}` });
  }
}

const markOf = (hours: number) =>
  ({ 1: "1h", 24: "24h", 72: "72h", 168: "7d" } as const)[
    hours as 1 | 24 | 72 | 168];

async function postJobs(e: JobEnv, row: JobRow, client: string, at: string,
  zone: string): Promise<JobRan[]> {
  const out: JobRan[] = [];
  const posts = await e.ports.posts(client, at);
  for (const p of posts) {
    const ready = (row.marks ?? [row.afterHours!])
      .filter((h) => postReadyAt(p.publishedAt, h) <= at);
    for (const [i, h] of ready.entries()) {
      const name = `read-post:${p.post}:${h}`;
      // a later mark replaces one that could not be read
      if (i < ready.length - 1) {
        const was = await e.records.get<JobState>("job-state",
          key(client, name));
        if (was && was.doneSlot !== was.slot && was.failingSince) {
          await notRead(e, was, at);
          continue;
        }
      }
      const ran = await runSlot(e, row, client, `${p.post}:${h}`,
        name, at, zone, () =>
          e.ports.readPost(client, p.post, markOf(h)));
      if (ran) out.push(ran);
    }
  }
  return out;
}

/** One job or order that threw: logged and reported, and tried again on
 * the next pass. The others go on. */
export function jobFailed(job: string, client: string, at: string,
  x: unknown): JobRan {
  logError(x, { client, job, ts: at });
  return { job, slot: "error", state: "retrying",
    why: String((x as Error)?.message ?? x) };
}

/** A row that throws is not triaged: its agent's matter is filed, and
 * cleared once it runs again. */
async function brokenRow(e: JobEnv, row: JobRow, client: string,
  at: string, x?: unknown): Promise<void> {
  if (row.agent === undefined) return;
  const key = `${client}/step/${row.id}`;
  if (x === undefined) return clearMatter(e, key);
  await stoppedMatter(e, key, { client, kind: "triage", at,
    seat: row.agent, reasons: [`${row.id} broke: `
      + String((x as Error).message ?? x)] });
}

/** Every job of the table that is due for one client now. */
export async function runJobs(e: JobEnv, client: string, at: string):
  Promise<JobRan[]> {
  const zone = (await rulesOf(e.records, client)).timeZone;
  const out: JobRan[] = [];
  try {
    out.push(...await portMatters(e, client, at));
  } catch (x) { out.push(jobFailed("port-matters", client, at, x)); }
  for (const row of JOBS) {
    if (row.every === "tick") continue;
    try {
      // cleared only by the row's own good run, never by a pass it sat out
      if (await runRow(e, row, client, at, zone, out)) {
        await brokenRow(e, row, client, at);
      }
    } catch (x) {
      out.push(jobFailed(row.id, client, at, x));
      await brokenRow(e, row, client, at, x);
    }
  }
  await approvedPieces(e, client, at, out);
  return out;
}

async function runRow(e: JobEnv, row: JobRow, client: string, at: string,
  zone: string, out: JobRan[]): Promise<boolean> {
  if (row.every === "order") {
    if (await e.locked?.(client)) return false;
    const run = row.id === "logo-order" ? logoJobs
      : row.id === "search-order" ? searchJobs
        : row.id === "social-order" ? socialOrderJobs
          : row.id === "social-insights" ? insightsJobs
            : row.id === "schedule-order" ? scheduleJobs
            : ADS_JOBS[row.id] ?? orderJobs;
    let worked = false;
    const ran = await oneHolder(e, client, `order-${row.id}`, async () => {
      const got = await run(e, row, client, at, zone);
      worked = true;
      return got;
    });
    await recordStops(e, client, ran, at);
    out.push(...ran);
    return worked;
  }
  if (row.every === "after-post") {
    out.push(...await postJobs(e, row, client, at, zone));
    return true;
  }
  const slot = dueSlot(row, at, zone);
  if (slot === null) return false;
  const ran = await runSlot(e, row, client, slot, row.id, at, zone);
  if (ran) out.push(ran);
  return ran?.state === "done";
}
