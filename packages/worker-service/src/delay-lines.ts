// The one place that decides what a client hears about a delay. A matter
// is one order at one step and has at most three lines: there is a short
// delay, we are still trying, it is with our team. None goes while the
// step waits for the client's own answer. A line names a time only where
// a try of our own stands on the clock, and that time is followed by one
// more line. Every other line says we write tomorrow at the latest, and
// the team line, a day after the matter opened, is that line.
import { marketingClientLine } from "@payroll/contract";
import { queueClientMessage, queuedMessages } from "./client-messages";
import { ORDER_KINDS } from "./order-net";
import { timePhrase } from "./step-times";
import type { JobEnv } from "./jobs";

/** Minutes the first line tells the client to expect (LEDGER 4xm). */
export const DELAY_MINUTES = 60;
const DAY = 86_400_000;
// what a slot says beyond its step: the day, the judge's turn, the round
const DAY_IN_SLOT = /:?\d{4}-\d{2}-\d{2}$/;
const COLLECTION = "delay-matter";

export type Words = { en: string; ar: string };

/** One order at one step. Only `delayMatter` makes one, so that what was
 * timed, what failed and what passed are always the same matter. */
export type DelayMatter = { job: string; step: string;
  readonly isMatter: true };

export const delayMatter = (job: string, slot: string): DelayMatter => ({
  job: job.replace(/:judge(:\d+)?$/, ""),
  step: slot.replace(DAY_IN_SLOT, "").replace(/(^|:)judge:/, "$1")
    .replace(/:\d+$/, ""),
  isMatter: true });

/** What a step reports of itself; no line is chosen by a caller. */
export type Trouble = {
  matter: DelayMatter; at: string;
  /** A further try of our own stands on the clock then. */
  nextTry?: string;
  /** It failed again after the client heard of the delay. */
  again?: boolean;
  /** No try is left that the client can count on: a person has it. */
  team?: boolean;
  /** Nothing is said yet: only the day with a person is counted. */
  quiet?: true;
  /** Minutes the first line names, and what it is about. */
  minutes?: number; what?: Words;
  /** A step's own first line, in place of the short delay's. */
  first?: Words;
  /** A time the client was told has just passed. */
  over?: true;
  /** The first line says we will write again when it carries on. */
  promises?: true;
  /** The key the matter's lines are sent under, where it has its own. */
  key?: string;
};

type Kept = { n: number; open: boolean; job: string; key?: string;
  since?: string; told?: true; until?: string; still?: true; team?: true;
  what?: Words; promised?: true; lines?: number };
/** A matter's lines, the one saying it moves again included. */
const MOST = 3;

const WHAT: Record<string, string> = {
  "website-order": "delay.website", "logo-order": "delay.logo",
  "ads-order": "delay.ads", "search-order": "delay.search",
  "social-order": "delay.posts", "schedule-order": "delay.schedule" };

/** What a job's lines are about, in the client's words. */
export const wordsOf = (job: string): Words => {
  const kind = job.split(":")[0]!;
  return marketingBoth(WHAT[kind] ?? "delay.work");
};

/** Whether the client is already told of some delay of this job. */
export async function delayOpen(e: JobEnv, client: string, job: string) {
  const all = await e.records.list<Kept>(COLLECTION, `${client}/${job}/`);
  return all.some((m) => m.value.open);
}

/** Whether the client reads that this job is with our team, still. */
export async function delayWithTeam(e: JobEnv, client: string, job: string) {
  const all = await e.records.list<Kept>(COLLECTION, `${client}/${job}/`);
  return all.some((m) => m.value.open && m.value.team);
}

const rk = (client: string, x: DelayMatter) =>
  `${client}/${x.job}/${x.step}`;

function baseOf({ job, step }: DelayMatter, m: Pick<Kept, "n" | "key">) {
  return `${m.key ?? `delay/${job}${step ? `/${step}` : ""}`}`
    + (m.n ? `#${m.n}` : "");
}

/** Whether only the client is waited on: the order's own record says. */
async function clientsTurn(e: JobEnv, client: string, job: string,
  at: string): Promise<boolean> {
  return await turnOf(e, client, job, at) === "client";
}

/** Whose turn the order's own record says it is; undefined where there
 * is no record to say. */
async function turnOf(e: JobEnv, client: string, job: string,
  at: string): Promise<"client" | "ours" | "date" | undefined> {
  const [kind, order] = job.split(":");
  const rule = order ? ORDER_KINDS[kind!] : undefined;
  const rec = rule && await e.records.get<Record<string, unknown>>(kind!,
    `${client}/${order}`);
  if (!rec) return undefined;
  // linking their own accounts is the client's, which the net counts
  // as a step that stands still
  if (kind === "schedule-order" && rec["step"] === "link") return "client";
  const held = rule!.held(rec, Date.parse(at));
  return held.stuck.length ? "ours"
    : held.client !== null ? "client" : "date";
}

/** Whether this sentence stands: said today, nothing moved since. */
async function stands(e: JobEnv, client: string, en: string, at: string) {
  const said = (await queuedMessages(e.records, client))
    .filter((m) => m.kind === "delay");
  const last = said.filter((m) => m.en === en)
    .map((m) => Date.parse(m.at)).sort((a, b) => b - a)[0];
  return last !== undefined && Date.parse(at) - last < DAY
    && !said.some((m) => m.key.endsWith("/on") && Date.parse(m.at) >= last);
}

async function send(e: JobEnv, client: string, key: string, at: string,
  w: Words) {
  if (await stands(e, client, w.en, at)) return;
  await queueClientMessage(e, { client, key, kind: "delay", at,
    en: w.en, ar: w.ar });
}

const withTeam = async (e: JobEnv, client: string, base: string,
  at: string, m: Kept) => {
  if (m.team) return;
  // the last line a matter has promises no further one
  const last = (m.lines ?? 0) >= MOST - 1;
  await send(e, client, `${base}/team`, at,
    named(last ? "delay.team-last" : "delay.team", m));
  m.team = true;
  m.lines = (m.lines ?? 0) + 1;
  if (!last) m.promised = true;
};

/** A line that names its matter, so that no two matters read alike. */
const named = (id: string, m: Pick<Kept, "what" | "job">): Words => {
  const what = m.what ?? wordsOf(m.job);
  return { en: marketingClientLine(id, { what: what.en }).en,
    ar: marketingClientLine(id, { what: what.ar }).ar };
};

const stillTrying = async (e: JobEnv, client: string, base: string,
  at: string, m: Kept) => {
  if (m.still || m.team || !m.told || !m.what) return;
  const en = marketingClientLine("delay.still-trying",
    { what: m.what.en });
  const ar = marketingClientLine("delay.still-trying",
    { what: m.what.ar });
  await send(e, client, `${base}/still`, at, { en: en.en, ar: ar.ar });
  m.still = m.promised = true;
  m.lines = (m.lines ?? 0) + 1;
};

async function notDone(e: JobEnv, client: string, base: string,
  at: string, m: Kept) {
  if (m.still || (m.lines ?? 0) >= MOST) return;
  await send(e, client, `${base}/not-done`, at, named("delay.not-done", m));
  m.still = true;
  m.lines = (m.lines ?? 0) + 1;
}

async function firstLine(e: JobEnv, client: string, base: string,
  t: Trouble, m: Kept) {
  const what = m.what!.en, ar = m.what!.ar;
  // a time is named only where a try of our own stands on the clock
  const timed = !t.first && t.nextTry !== undefined
    && Date.parse(t.nextTry) > Date.parse(t.at);
  const minutes = t.minutes ?? DELAY_MINUTES;
  const id = timed ? "delay.message-time" : "delay.short";
  const slots = (w: string) => ({ what: w,
    ...(timed ? { time: timePhrase(minutes) } : {}) });
  await send(e, client, base, t.at, t.first ?? {
    en: marketingClientLine(id, slots(what)).en,
    ar: marketingClientLine(id, slots(ar)).ar });
  m.told = true;
  m.lines = (m.lines ?? 0) + 1;
  if (t.promises || (!t.first && !timed)) m.promised = true;
  if (timed) {
    m.until = new Date(Date.parse(t.at) + minutes * 60_000).toISOString();
  }
}

/** A step is in trouble: what that lets the client hear, if anything. */
export async function delayed(e: JobEnv, client: string, t: Trouble) {
  const { job } = t.matter;
  // background work of ours (a study, a reading) keeps no client waiting
  if (!job.includes(":") && !job.startsWith("stopped")) return;
  if (await clientsTurn(e, client, job, t.at)) return;
  const key = rk(client, t.matter);
  const had = await e.records.get<Kept>(COLLECTION, key);
  const m: Kept = had?.open ? had : { n: had?.n ?? 0, open: true,
    job, since: t.at, ...(t.key ? { key: t.key } : {}) };
  const base = baseOf(t.matter, m);
  m.what = t.what ?? m.what ?? wordsOf(job);
  if (t.team) await withTeam(e, client, base, t.at, m);
  else if (t.quiet) { /* only the day is counted */ }
  // a time told after "with our team" is followed too, once
  else if (t.over && m.team) await notDone(e, client, base, t.at, m);
  else if (!m.told) {
    if (!m.team) await firstLine(e, client, base, t, m);
  } else if (t.again) await stillTrying(e, client, base, t.at, m);
  await e.records.put(COLLECTION, key, m);
}

function marketingBoth(id: string): Words {
  const w = marketingClientLine(id);
  return { en: w.en, ar: w.ar };
}

/** A step held on our side, with no failure to report: a silent judge,
 * say. A day of it and the client hears it is with our team. Where the
 * record says the client or a date is waited for, nothing is counted. */
export async function delayHeld(e: JobEnv, client: string,
  matter: DelayMatter, at: string) {
  if (await turnOf(e, client, matter.job, at) !== "ours") return;
  await delayed(e, client, { matter, at, quiet: true });
}

const DUE = "delay-due";
type Due = { job: string; step: string; until: string | null };

/** A line told the client how long the step takes: once that time is
 * over and the step is still ours, the delay lines follow. */
export async function delayTimed(e: JobEnv, client: string,
  matter: DelayMatter, until: string) {
  await e.records.put(DUE, rk(client, matter),
    { job: matter.job, step: matter.step, until });
}

async function timesOver(e: JobEnv, client: string, at: string) {
  for (const { key, value: d } of await e.records.list<Due>(DUE,
    `${client}/`)) {
    if (d.until === null || Date.parse(d.until) > Date.parse(at)) continue;
    await e.records.put(DUE, key, { ...d, until: null });
    if (await turnOf(e, client, d.job, at) !== "ours") continue;
    await delayed(e, client, { matter: delayMatter(d.job, d.step), at,
      over: true });
  }
}

/** Each tick: what a time told, or a day with a person, now calls for. */
export async function delayFollow(e: JobEnv, client: string, at: string) {
  const now = Date.parse(at);
  await timesOver(e, client, at);
  for (const { key, value: m } of await e.records.list<Kept>(COLLECTION,
    `${client}/`)) {
    if (!m.open || await clientsTurn(e, client, m.job, at)) continue;
    const base = baseOf(delayMatter(m.job,
      key.slice(client.length + m.job.length + 2)), m);
    const before = JSON.stringify(m);
    if (m.until !== undefined && Date.parse(m.until) <= now) {
      await stillTrying(e, client, base, at, m);
      delete m.until;
    }
    if (now - Date.parse(m.since ?? at) >= DAY) {
      await withTeam(e, client, base, at, m);
    }
    if (JSON.stringify(m) !== before) {
      await e.records.put(COLLECTION, key, m);
    }
  }
}

/** The step passed: a later fault is a new matter. Where the client was
 * told we would write when it carries on, we do. */
export async function delayPassed(e: JobEnv, client: string,
  matter: DelayMatter, at: string): Promise<void> {
  const { job } = matter;
  const key = rk(client, matter);
  if ((await e.records.get<Due>(DUE, key))?.until) {
    await e.records.put(DUE, key,
      { job, step: matter.step, until: null });
  }
  const m = await e.records.get<Kept>(COLLECTION, key);
  if (!m?.open) return;
  if (m.promised && (m.lines ?? 0) < MOST) {
    await send(e, client, `${baseOf(matter, m)}/on`, at,
      named("delay.moving", m));
  }
  await e.records.put(COLLECTION, key,
    { n: m.n + 1, open: false, job });
}
