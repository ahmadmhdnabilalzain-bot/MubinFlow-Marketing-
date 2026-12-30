// A step whose run ended held: the account manager is told by one alarm a
// held row and the order rests. An answer to the alarm starts it again,
// once; a silent talk's hold is also asked again by the clock. No other
// hold is ever started by time.
import { logError } from "./error-log";
import {
  marketingHeldAlarm, marketingHeldOver, marketingHeldToldUp,
  marketingRowByWords,
  marketingRowStep,
} from "@payroll/marketing/marketing";
import type { MarketingAlarm } from "@payroll/contract";
import type { JobEnv } from "./jobs";
import type { OrderKind, OrderRecord } from "./order-kind";
import type { JobResult } from "./types";

type HeldResult = Extract<JobResult, { code: "held" }>;
type Noted = NonNullable<OrderRecord["held"]>[number];

/** Minutes after a silent hold that its asking `n` (from 0) is due: 10,
 * 60, then every 360 (tools/lib/talk-unfinished.mjs keeps the same). */
export const dueAfter = (n: number) =>
  n === 0 ? 10 : n === 1 ? 60 : 360 * (n - 1);

/** The note of a row: a matter held before keeps its alarm, its first
 * time and its count, so it is told once and asked on one clock. */
const note = (alarm: string, row: HeldResult["held"][number],
  at: string, was?: Noted): Noted => ({ alarm, matter: row.matter,
  ...(row.history ? { said: row.at } : {}),
  ...(was?.goOns ? { goOns: was.goOns } : {}),
  ...(row.clock ? { clock: true, since: was?.since ?? at,
    tries: was?.tries ?? 0 } : {}) });

const toldUp = async (e: JobEnv, client: string, alarm: string,
  row: HeldResult["held"][number], at: string) => {
  if (row.handUp) {
    await marketingHeldToldUp(e.host.ports.store, client, alarm,
      row.handUp, at);
  }
};

const shown = (text: string, max: number) => text.length <= max ? text
  : `${text.slice(0, max - 30)}… (+${text.length - max + 30} characters)`;

/** A row's words; one that comes back says how often it was answered
 * without success, quotes the last answer and when it was tried: each
 * opening reads new, so an answered row opens again. */
function figures(why: string, answered?: string, times = 1,
  tried?: string): string {
  const quote = answered === undefined ? ""
    : ` Answered ${times > 1 ? `${times} times, last` : "before"}: "${
      shown(answered, 90)}". Tried again ${
      tried!.slice(0, 16).replace("T", " ")}.`;
  return shown(why, 400 - quote.length) + quote;
}

const GO_ON = " Answer with goOn: true to release it; "
  + "words alone buy nothing.";

/** Known to buy nothing: a talk's own row, whose answer is words to the
 * talk. Any other kind counts as buying. */
const free = (row: HeldResult["held"][number]) => {
  const r = row as { talk?: unknown; makes?: unknown; gone?: unknown };
  return !!r.talk && !r.makes && !r.gone && !row.matter.startsWith("paid:");
};

/** A release of these spends on a picture: the row says how to give it. */
const paid = (row: HeldResult["held"][number]) => {
  const r = row as { makes?: unknown; gone?: unknown };
  return !!r.makes || !!r.gone || row.matter.startsWith("paid:")
    || /\/age-[0-9a-f]+$/.test(row.matter);
};

/** A row closed because its step passed, or was stopped, is over for
 * good: a later fault is a new row. */
/** Why a row of work that ended well is closed. */
export const DONE = "done: the new version was accepted";
const PASSED = [DONE, "the step ran", "the step ran past it",
  "the piece passed", "stopped", "delivered", "settled"];
const over = (a: MarketingAlarm) => a.answer?.reply?.do === "stop"
  || PASSED.includes(a.closedWhy ?? "");

/** The newest row still standing for this whole matter of this job. */
async function rowOfMatter(e: JobEnv, client: string, job: string,
  matter: string) {
  const start = `run ${job} `;
  // a row stored before rows named their matter has it in its name
  const of = (a: MarketingAlarm) => a.matter
    ?? a.subject.slice(start.length, a.subject.lastIndexOf(" "));
  const l = await e.host.ports.store.list(client, "alarm", (a) =>
    a.subject.startsWith(start) && of(a) === matter && !over(a));
  if (!l.ok) throw new Error(l.message);
  return l.records.map((x) => x.record)
    .sort((x, y) => x.raisedAt < y.raisedAt ? 1 : -1)[0]?.subject;
}

/** The subject of a matter's new row: never one that is over. */
async function newRow(e: JobEnv, client: string, name: string,
  raised: string, at: string) {
  const had = await alarmOf(e, client, name + raised);
  return name + (had && over(had) ? at : raised);
}

/** The answers a row had that did not end its matter, and the last. */
export function answersOf(a: MarketingAlarm | undefined) {
  // a row that passed is never taken up again: every answer on a row
  // still standing was one without success
  const all = [...(a?.history ?? []).flatMap((h) =>
    h.answer ? [h.answer] : []),
  ...(a?.answer && !PASSED.includes(a.closedWhy ?? "") ? [a.answer] : [])];
  return { times: all.length, said: all.at(-1)?.words };
}

/** Raises one alarm a held row and notes them on the order's record. */
export async function holdRun(e: JobEnv, client: string, order: string,
  rec: Pick<OrderRecord, "held">, r: HeldResult,
  at: string, step?: string): Promise<void> {
  const before = rec.held ?? [];
  rec.held = [];
  for (const row of r.held) {
    const was = before.find((h) => h.matter === row.matter);
    // a row whose words changed since its alarm is told again
    const known = was && !(row.history && was.said !== row.at)
      ? was.alarm : undefined;
    const job = row.order ?? order;
    const name = `run ${job} ${row.matter} `;
    // one standing matter is one row: the one it had, note or no note
    const subject = known ?? await rowOfMatter(e, client, job, row.matter)
      ?? await newRow(e, client, name, row.at, at);
    const had = await alarmOf(e, client, subject);
    const answer = had?.answer;
    // an answer that was used up and the step held again, or a declared
    // row whose answer settled nothing ("go on"): the row comes back
    const spent = answer !== undefined && !was?.stopped
      && answer.reply?.do !== "stop"
      && (was === undefined || was.released === true
        || (declaredRow(row.matter) && answer.reply?.do === "go-on"));
    if (known && !spent) {
      // the same alarm may now be a row that buys
      await marketingRowByWords(e.host.ports.store, client, known,
        free(row));
      rec.held.push(note(known, row, at, was));
      await toldUp(e, client, known, row, at);
      continue;
    }
    const { times, said } = answersOf(had);
    if (!await marketingHeldAlarm(e.host.ports.store, client, subject,
      `job ${job}`, figures(
        `job ${job}: ${row.why}${paid(row) ? GO_ON : ""}`, said, times, at),
      spent ? at : row.at, "run", row.to, undefined, undefined, undefined,
      order, row.matter)) {
      throw new Error(`no alarm could be raised on order ${order}`);
    }
    await marketingRowByWords(e.host.ports.store, client, subject,
      free(row));
    if (step) {
      await marketingRowStep(e.host.ports.store, client, subject, step);
    }
    rec.held.push(note(subject, row, at, spent ? was : undefined));
    await toldUp(e, client, subject, row, at);
  }
  // a matter no longer held closes its row by itself; an answered one
  // closes only when its step has run and passed: a run that stopped
  // before reaching it names it again later
  const gone: Noted[] = [];
  for (const h of before) {
    if (!rec.held!.some((x) => x.alarm === h.alarm)
      && !(await alarmOf(e, client, h.alarm))?.answer) gone.push(h);
  }
  await closeRows(e, client, gone, "the step ran past it", at);
}

type Said = { matter: string; words: string; by: string; clock?: boolean;
  stop?: boolean; goOn?: boolean; remake?: boolean; goOns?: number;
  settled?: boolean };

/** The row of a website adjust round (consent-row.ts): answered by go on
 * (one round each), stop, or settled. */
const roundRow = (matter: string) =>
  /^(build-review|change-picture)\//.test(matter);

const due = (h: Noted, at: string) => h.clock === true
  && Date.parse(at) - Date.parse(h.since!) >= dueAfter(h.tries!) * 60_000;

/** The count after an asking at `at`: it takes in every time passed, so
 * times missed while nothing ran are not made up one a tick. */
const triesBy = (h: Noted, at: string) => {
  let n = h.tries! + 1;
  while (due({ ...h, tries: n }, at)) n += 1;
  return n;
};

/** A row decided by a declared reply only: free words are filed on its
 * alarm and change nothing. */
const declaredRow = (matter: string) =>
  /^(wish-judge|comment-sort|set-face)\//.test(matter);

async function alarmOf(e: JobEnv, client: string, alarm: string) {
  const got = await e.host.ports.store.get(client, "alarm",
    `talk-held/${alarm}`);
  return got.ok ? got.record : undefined;
}

/** What a noted row has to be told now, if anything. */
async function saidOf(e: JobEnv, client: string, h: Noted, at: string):
  Promise<Said | undefined> {
  const answer = (await alarmOf(e, client, h.alarm))?.answer;
  const clock = () => due(h, at)
    ? { matter: h.matter, words: "", by: "clock", clock: true } : undefined;
  if (roundRow(h.matter)) {
    const a = await alarmOf(e, client, h.alarm);
    const said = { matter: h.matter, words: "",
      by: a?.answer?.by ?? "clock" };
    if ((a?.goOns ?? 0) > (h.goOns ?? 0)) {
      return { ...said, goOn: true, goOns: a!.goOns! };
    }
    if (a?.closedAt && !a.closedWhy && a.answer) {
      return { ...said, settled: true };
    }
    if (a?.answer?.reply?.do === "stop" && !h.stopped) {
      return { ...said, stop: true };
    }
    return h.stopped ? undefined : clock();
  }
  if (!declaredRow(h.matter)) {
    return answer ? { matter: h.matter, words: answer.words, by: answer.by }
      : clock();
  }
  const stop = answer?.reply?.do === "stop";
  // two faces in a set: its own two answers, and no clock
  if (h.matter.startsWith("set-face/")) {
    const reply = answer?.reply?.do;
    return answer && (reply === "remake" || reply === "go-on")
      ? { matter: h.matter, words: answer.words, by: answer.by,
        remake: reply === "remake" } : undefined;
  }
  if (answer && stop !== !!h.stopped) {
    return { matter: h.matter, words: answer.words, by: answer.by,
      ...(stop ? { stop } : { goOn: true }) };
  }
  return h.stopped ? undefined : clock();
}

/** Each noted alarm of `held` that was answered, and each silent hold the
 * clock has come to (`at`): nobody's words, only "ask again". */
async function answered(e: JobEnv, client: string, held: Noted[],
  at: string, take: (said: Said, h: Noted) => Promise<void>) {
  for (const h of [...held]) {
    const said = await saidOf(e, client, h, at);
    if (said) await take(said, h);
  }
}

/** The note after what was said: the clock's stays, a stop waits for a
 * reply that takes it back, an answer ends it. */
function after(h: Noted, said: Said, at: string): Noted[] {
  const { stopped: _s, ...plain } = h;
  if (said.clock) return [{ ...h, tries: triesBy(h, at), woken: true }];
  if (said.stop) return [{ ...h, stopped: true }];
  // the row stays, told once, and the step runs once
  if (said.goOns !== undefined) {
    return [{ ...plain, goOns: said.goOns, woken: true }];
  }
  return said.goOn ? [{ ...plain, clock: true, since: h.since ?? at,
    tries: h.tries ?? 0, released: true }] : [];
}

/** Closes the rows of notes that are over: each alarm by itself. */
export async function closeRows(e: JobEnv, client: string,
  held: readonly Noted[], why: string, at: string): Promise<void> {
  for (const h of held) {
    if (!await marketingHeldOver(e.host.ports.store, client, h.alarm, why,
      at)) throw new Error(`talk-held/${h.alarm} could not be closed`);
  }
}

/** A step of the order ran: a row of that step (or one that names none)
 * that a person ever answered is over, however often it was raised again,
 * so none stays open on work done. A failure is logged as an error and
 * not thrown: the step stands, and a throw would run it, and pay for it,
 * again. Its rows stay open, before a person. */
export async function closeAnswered(e: JobEnv, client: string,
  order: string, at: string, step?: string): Promise<void> {
  try {
    const l = await e.host.ports.store.list(client, "alarm", (a) =>
      a.order === order && a.subject.startsWith("run ")
      && a.closedAt === undefined
      && (a.answer !== undefined
        || (a.history ?? []).some((h) => h.answer !== undefined))
      && (a.step === undefined || a.step === step));
    if (!l.ok) throw new Error(l.message);
    await closeRows(e, client, l.records.map((x) =>
      ({ alarm: x.record.subject }) as Noted), DONE, at);
  } catch (x) {
    logError(x, { client, job: "close-answered" });
  }
}

/** The one place a step that ended well closes its own rows: those it was
 * held by, and those answered on the way. */
export async function stepDone(e: JobEnv, client: string, order: string,
  rec: Pick<OrderRecord, "held">, at: string, step: string): Promise<void> {
  await closeRows(e, client, rec.held ?? [], DONE, at);
  await closeAnswered(e, client, order, at, step);
  delete rec.held;
}

/** Releases what was answered or is due, each once; true where nothing
 * of `rec` still waits. A clock's note stays, `woken`, until the step
 * has run: held again, it goes on counting. */
export async function carried(e: JobEnv, client: string,
  rec: Pick<OrderRecord, "held">, at: string,
  release: (said: Said) => Promise<unknown>,
  keep: () => Promise<void>): Promise<boolean> {
  await answered(e, client, rec.held ?? [], at, async (said, h) => {
    await release(said);
    rec.held = (rec.held ?? []).flatMap((x) => x !== h ? [x]
      : after(h, said, at));
    await keep();
    // a round's stop keeps its row open: nothing is closed for it
    if (said.stop && !roundRow(h.matter)) {
      await closeRows(e, client, [h], "stopped", at);
    }
    if (said.remake !== undefined) {
      await closeRows(e, client, [h], "answered", at);
    }
  });
  if ((rec.held ?? []).some((h) => !h.woken)) return false;
  if (!rec.held?.length) delete rec.held;
  await keep();
  return true;
}

/** Has a person declared a stop on any of these rows? */
export async function stopAsked(e: JobEnv, client: string,
  held: readonly Noted[]): Promise<boolean> {
  for (const h of held.filter((x) => declaredRow(x.matter))) {
    const answer = (await alarmOf(e, client, h.alarm))?.answer;
    if (answer?.reply?.do === "stop") return true;
  }
  return false;
}

/** True where a person stopped the work while it was being made: looked
 * at right before it passes on. */
export async function stoppedSince(e: JobEnv, client: string,
  rec: Pick<OrderRecord, "held">, at: string,
  release: (said: Said) => Promise<unknown>): Promise<boolean> {
  let stopped = false;
  for (const h of [...rec.held ?? []]) {
    if (!declaredRow(h.matter)) continue;
    const answer = (await alarmOf(e, client, h.alarm))?.answer;
    if (answer?.reply?.do !== "stop") continue;
    const said = { matter: h.matter, words: answer.words, by: answer.by,
      stop: true };
    await release(said);
    rec.held = rec.held!.map((x) => x === h ? { ...h, stopped: true } : x);
    await closeRows(e, client, [h], "stopped", at);
    stopped = true;
  }
  return stopped;
}

/** `carried` for an order's own record. */
export const holdReleased = (e: JobEnv, k: OrderKind, client: string,
  order: string, rk: string, rec: OrderRecord, at: string) =>
  carried(e, client, rec, at,
    async (said) => k.ports.release?.(client, order, said),
    () => e.records.put(k.record, rk, rec));
