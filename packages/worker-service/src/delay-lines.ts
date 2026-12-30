// The one place that decides what a client hears about a delay. A matter
// is one order at one step; what is heard is counted for the order: at
// most one delay line a day, no sentence twice, three while it is held,
// and after "with our team" nothing until the work moves again. None goes
// while the step waits for the client's own answer, and none names a
// time: with one line a day nothing could follow it.
import { marketingClientLine } from "@payroll/contract";
import { queueClientMessage } from "./client-messages";
import { askOpen } from "./delay-asks";
import { ORDER_KINDS } from "./order-net";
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
  /** It failed again after the client heard of the delay. */
  again?: boolean;
  /** No try is left that the client can count on: a person has it. */
  team?: boolean;
  /** Nothing is said yet: only the day with a person is counted. */
  quiet?: true;
  /** What the matter is about. */
  what?: Words;
  /** A step's own first line, in place of the short delay's. */
  first?: Words;
  /** The work waits to start: no hold, once it starts. */
  waits?: true;
  /** The first line says we will write again when it carries on. */
  promises?: true;
  /** The key the matter's lines are sent under, where it has its own. */
  key?: string;
};

type Kept = { n: number; open: boolean; job: string; key?: string;
  since?: string; told?: true; still?: true; team?: true;
  what?: Words };
/** What the client of one order has read since it last moved. */
type Heard = { said: string[]; last?: string; team?: true;
  promised?: true;
  /** A line said that our work is late (not merely waiting to start). */
  held?: true;
  /** What the first line was about: what is said to move again. */
  what?: Words };
const HEARD = "delay-heard";
/** The delay lines of one hold; "moving again" comes after them. */
const MOST = 3;

const heardOf = async (e: JobEnv, client: string, job: string) =>
  await e.records.get<Heard>(HEARD, `${client}/${job}`) ?? { said: [] };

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

/** Whether the client reads of a delay of ours on this job, still. */
export async function delayHeldSaid(e: JobEnv, client: string,
  job: string) {
  const h = await heardOf(e, client, job);
  return h.team === true || h.held === true;
}

/** A line that names when the work will be ready, for every service: not
 * said to a client who reads that we are held, and a time that passes
 * without the work is followed by the delay lines. */
export async function delayPromise(e: JobEnv, client: string,
  matter: DelayMatter, until: string, say: () => Promise<unknown>) {
  if (await delayHeldSaid(e, client, matter.job)) return;
  await say();
  await delayTimed(e, client, matter, until);
}

const rk = (client: string, x: DelayMatter) =>
  `${client}/${x.job}/${x.step}`;

function baseOf({ job, step }: DelayMatter, m: Pick<Kept, "n" | "key">) {
  return `${m.key ?? `delay/${job}${step ? `/${step}` : ""}`}`
    + (m.n ? `#${m.n}` : "");
}

/** Whether only the client is waited on: a question of ours to them is
 * open on the order, or the order's own record says it is their turn. */
async function clientsTurn(e: JobEnv, client: string, job: string,
  at: string): Promise<boolean> {
  return await askOpen(e, client, job)
    || await turnOf(e, client, job, at) === "client";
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
  // an ended order waits for no one and nothing of ours is late on it
  if (rule!.ended(rec)) return "date";
  const held = rule!.held(rec, Date.parse(at));
  return held.stuck.length ? "ours"
    : held.client !== null ? "client" : "date";
}

/** Sends the line unless the order's client has heard enough; whether
 * it went. */
async function send(e: JobEnv, client: string, job: string, key: string,
  at: string, w: Words, is: { team?: true; promises?: boolean;
    what?: Words | undefined; waits?: true | undefined } = {}) {
  const h = await heardOf(e, client, job);
  if (h.team || h.said.length >= MOST || h.said.includes(w.en)
    || h.last && Date.parse(at) - Date.parse(h.last) < DAY) return false;
  await queueClientMessage(e, { client, key, kind: "delay", at,
    en: w.en, ar: w.ar });
  await e.records.put(HEARD, `${client}/${job}`, { ...h,
    said: [...h.said, w.en], last: at, ...(is.team ? { team: true } : {}),
    ...(!h.what && is.what ? { what: is.what } : {}),
    ...(is.promises ? { promised: true } : {}),
    ...(is.waits ? {} : { held: true }) });
  return true;
}

const withTeam = async (e: JobEnv, client: string, base: string,
  at: string, m: Kept) => {
  if (m.team) return;
  // the last line of a hold promises no further one
  const last = (await heardOf(e, client, m.job)).said.length >= MOST - 1;
  if (await send(e, client, m.job, `${base}/team`, at,
    named(last ? "delay.team-last" : "delay.team", m),
    { team: true, promises: !last, what: m.what })) m.team = true;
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
  if (await send(e, client, m.job, `${base}/still`, at,
    named("delay.still-trying", m), { promises: true, what: m.what })) {
    m.still = true;
  }
};

async function firstLine(e: JobEnv, client: string, base: string,
  t: Trouble, m: Kept) {
  if (await send(e, client, m.job, base, t.at,
    t.first ?? named("delay.short", m), { what: m.what, waits: t.waits,
    // a step's own line promises no further one unless it says so
    promises: t.promises === true || !t.first })) {
    m.told = true;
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
    await delayed(e, client, { matter: delayMatter(d.job, d.step), at });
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
  await e.records.put(COLLECTION, key,
    { n: m.n + 1, open: false, job });
  // the order moves again once nothing of it is held
  if (await delayOpen(e, client, job)) return;
  const heard = await heardOf(e, client, job);
  if (heard.promised) {
    const w = named("delay.moving", { ...m,
      ...(heard.what ? { what: heard.what } : {}) });
    await queueClientMessage(e, { client, key: `${baseOf(matter, m)}/on`,
      kind: "delay", at, en: w.en, ar: w.ar });
  }
  await e.records.put(HEARD, `${client}/${job}`, { said: [] });
}
