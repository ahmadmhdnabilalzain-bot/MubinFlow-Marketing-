// The state of one council run and the one way a member is asked: the
// time limit, the cost and the failure of every call are written down
// here, so no member's trouble is ever left out of the record.
import {
  MARKETING_COUNCIL_FAILURES_MAX, MARKETING_COUNCIL_LIMIT_MS,
  type MarketingCouncilPhase,
  type MarketingCouncilRepair,
  type MarketingCouncilSeat,
} from "@payroll/contract";
import { noTry } from "../../../../../tools/lib/seat-silence.mjs";
import { seenBy } from "./council-arabic";
import {
  applyFieldAnswers, FIELD_ROUNDS, FIELD_TRIES, fieldIssues, fieldPrompt,
  jsonOf,
} from "./council-fields";
import { withRepair } from "./council-repair";
import type {
  MarketingCouncilAnswer, MarketingCouncilMember,
  MarketingCouncilOptions,
} from "./council-types";

type Seat = Omit<MarketingCouncilSeat, "core" | "cited">;

/** A seat's failure budget is spent (LEDGER 4mq): the run stops here, and
 * the answers filed so far are kept for a run again. */
export class Hold extends Error {}

export type CouncilRun = {
  members: MarketingCouncilMember[]; now: () => number;
  rng: () => number; limitMs: number; start: number;
  ctl: AbortController;
  /** The input held Arabic script: a Gemini seat is told it is left out. */
  arabic: boolean;
  /** A slip in shape or reading is asked once more. */
  repair: boolean;
  /** Slips used: a 5xx retry, a repair turn or a failed ask counts one.
   * The budget is each seat's own; `slips` is the run's total. */
  slips: number;
  seatSlips: Map<string, number>;
  seats: Map<string, Seat>;
  /** The seat and phase pairs whose one free repair is spent: the
   * first repair of a seat in a phase costs the run no slip. */
  repaired: Set<string>;
  /** The seats already replaced by a fresh member (once each). */
  renewed: Set<string>;
  /** Each repair turn: the seat, the round, the problem, whether it held. */
  repairs: MarketingCouncilRepair[];
  /** The core hash each member has said back, and the pack files each
   * has read. */
  acked: Map<string, string>; read: Map<string, Set<string>>;
  phaseMs: Record<MarketingCouncilPhase, number>;
};

/** A run, with its clock and its limit of at most five minutes. */
export function startRun(members: MarketingCouncilMember[],
  o: MarketingCouncilOptions): CouncilRun {
  const now = o.now ?? Date.now;
  const limitMs = Math.min(o.limitMs ?? MARKETING_COUNCIL_LIMIT_MS,
    MARKETING_COUNCIL_LIMIT_MS);
  return { members, now, acked: new Map(), read: new Map(),
    rng: o.rng ?? Math.random, limitMs,
    start: now(), ctl: new AbortController(), arabic: false,
    repair: o.repair !== false, slips: 0, seatSlips: new Map(),
    repairs: [], repaired: new Set(), renewed: new Set(),
    phaseMs: { brainstorm: 0, draft: 0, review: 0, distinct: 0, bench: 0 },
    seats: new Map(members.map((m) => [m.id, { id: m.id, vendor: m.vendor,
      model: m.model, ms: 0, costUsd: 0, failures: [] }])) };
}

export const elapsed = (r: CouncilRun) => r.now() - r.start;
export const overLimit = (r: CouncilRun) =>
  r.ctl.signal.aborted || elapsed(r) > r.limitMs;

/** Notes a call's cost and time against the member's seat. */
export function spend(r: CouncilRun, id: string,
  a: MarketingCouncilAnswer): void {
  const s = r.seats.get(id);
  if (s) s.costUsd += a.costUsd;
}

/** Notes that a member failed in a phase, and why. */
export function failed(r: CouncilRun, id: string,
  phase: MarketingCouncilPhase, why: string): void {
  r.seats.get(id)?.failures.push({ phase, why: why });
}

const late = (signal: AbortSignal) => new Promise<never>((_, reject) => {
  const stop = () => reject(new Error("the council ran out of time"));
  if (signal.aborted) stop();
  else signal.addEventListener("abort", stop, { once: true });
});

const slipsOf = (r: CouncilRun, id: string) => r.seatSlips.get(id) ?? 0;

/** Counts one slip against the seat's budget; false when it is spent. */
export function take(r: CouncilRun, id: string): boolean {
  r.slips += 1;
  r.seatSlips.set(id, slipsOf(r, id) + 1);
  return slipsOf(r, id) <= MARKETING_COUNCIL_FAILURES_MAX;
}

/** A seat's own retry after a 5xx: a slip, if its budget has one left.
 * A refused retry costs nothing unless the ask then fails. */
function retryAllowed(r: CouncilRun, id: string): boolean {
  if (slipsOf(r, id) >= MARKETING_COUNCIL_FAILURES_MAX) return false;
  return take(r, id);
}

/** Whether any seat has spent more than its budget. */
export const budgetSpent = (r: CouncilRun) => [...r.seatSlips.values()]
  .some((n) => n > MARKETING_COUNCIL_FAILURES_MAX);

const held = (r: CouncilRun, id: string) => new Hold(`the failure budget `
  + `of ${MARKETING_COUNCIL_FAILURES_MAX} is spent for seat ${id} `
  + `(${slipsOf(r, id)} slips: retries, repairs or failed asks): the run `
  + "is held; its answers are filed and a run again pays only for what "
  + "is missing");

type Reader<T> = (m: MarketingCouncilMember,
  a: MarketingCouncilAnswer) => T;

const readable = (read: () => unknown): boolean => {
  try {
    read();
    return true;
  } catch {
    return false;
  }
};

/** One member's answer, read by `read`. A wrong shape or a missed
 * reading check is asked once more with the exact problem; a second
 * failure is the member's failure. Whatever `read` throws is such a
 * check: content rules are applied after, to what was read. */
async function answered<T>(r: CouncilRun, member: MarketingCouncilMember,
  phase: MarketingCouncilPhase, system: string, text: string,
  read: Reader<T>): Promise<T> {
  const ask = async (prompt: string) => {
    const seen = seenBy(member, r.arabic, system, prompt);
    const a = await Promise.race([member.ask({ phase, ...seen,
      signal: r.ctl.signal,
      retry: () => retryAllowed(r, member.id),
      takes: (got) => readable(() => read(member, got)) }),
    late(r.ctl.signal)]);
    spend(r, member.id, a);
    const files = r.read.get(member.id) ?? new Set<string>();
    (a.filesRead ?? []).forEach((f) => files.add(f));
    r.read.set(member.id, files);
    return a;
  };
  const a = await ask(text).catch((e: unknown) => {
    // a silence, a hold or a refused key is no failure of the member
    if (noTry(e)) throw e;
    // the door's refusal of a draft (a rule breach) is asked once more
    // with the exact sentence, before it counts as a member failure
    if (breached(e) && r.repair && !r.ctl.signal.aborted) {
      return refusedOnce(r, member, phase, e, (p) => ask(withRepair(text, p)));
    }
    if (!r.ctl.signal.aborted && !take(r, member.id)) {
      throw held(r, member.id);
    }
    throw e;
  });
  let value: T;
  try {
    value = read(member, a);
  } catch (first) {
    const fixed = await fieldRepaired(r, member, phase, first, a, ask, read);
    if (fixed !== undefined) return fixed.value;
    return repaired(r, member, phase, first, (p) => ask(withRepair(text, p)),
      read);
  }
  a.confirm?.();
  return value;
}

/** Field-level repair: only the too-long fields go back, up to three
 * tries each; the answer is patched. undefined when the fault is not
 * of that kind; throws when a field is still wrong after its tries. */
async function fieldRepaired<T>(r: CouncilRun,
  member: MarketingCouncilMember, phase: MarketingCouncilPhase,
  first: unknown, a: MarketingCouncilAnswer,
  ask: (p: string) => Promise<MarketingCouncilAnswer>,
  read: Reader<T>): Promise<{ value: T } | undefined> {
  let err = first;
  let issues = fieldIssues(first instanceof Error ? first.message : "");
  const doc = jsonOf(a.text);
  if (!r.repair || r.ctl.signal.aborted || issues.length === 0 || !doc) {
    return undefined;
  }
  const tries = new Map<string, number>();
  const note = { seat: member.id, phase, problem:
    (err as Error).message };
  for (let n = 0; n < FIELD_ROUNDS && issues.length > 0; n += 1) {
    if (issues.some((i) => (tries.get(i.path) ?? 0) >= FIELD_TRIES)) break;
    issues.forEach((i) => tries.set(i.path, (tries.get(i.path) ?? 0) + 1));
    const b = await ask(fieldPrompt(doc, issues));
    const got = jsonOf(b.text) ?? {};
    applyFieldAnswers(doc, got, issues);
    const text = JSON.stringify(doc);
    try {
      const value = read(member, { ...a, text });
      a.confirm?.(text);
      r.repairs.push({ ...note, fixed: true });
      return { value };
    } catch (e) {
      err = e;
      issues = fieldIssues(e instanceof Error ? e.message : "");
    }
  }
  r.repairs.push({ ...note, fixed: false });
  throw err;
}

const breached = (e: unknown): e is Error => e instanceof Error
  && /^rule breach by /.test(e.message);

/** The one repair of a door refusal; a second refusal is the member's
 * failure and a slip, as a plain failed ask is. */
async function refusedOnce(r: CouncilRun, member: MarketingCouncilMember,
  phase: MarketingCouncilPhase, first: Error,
  again: (problem: string) => Promise<MarketingCouncilAnswer>):
  Promise<MarketingCouncilAnswer> {
  const note = { seat: member.id, phase,
    problem: first.message };
  let err: unknown = first;
  for (let n = 0; n < 3; n += 1) {
    try {
      const b = await again(err instanceof Error ? err.message
        : first.message);
      r.repairs.push({ ...note, fixed: true });
      return b;
    } catch (e) {
      if (noTry(e)) throw e;
      err = e;
      if (!breached(e)) break;
    }
  }
  r.repairs.push({ ...note, fixed: false });
  if (!r.ctl.signal.aborted && !take(r, member.id)) {
    throw held(r, member.id);
  }
  throw err;
}

/** The one repair turn: the seat is asked again with the problem. */
async function repaired<T>(r: CouncilRun, member: MarketingCouncilMember,
  phase: MarketingCouncilPhase, first: unknown,
  again: (problem: string) => Promise<MarketingCouncilAnswer>,
  read: Reader<T>): Promise<T> {
  if (r.ctl.signal.aborted || !r.repair) throw first;
  const free = !r.repaired.has(`${member.id}|${phase}`);
  r.repaired.add(`${member.id}|${phase}`);
  // a seat's first repair in a phase costs the run no slip (LEDGER 4mq:
  // a fault costs one call, never the run); a later one is a slip
  if (!free && !take(r, member.id)) throw held(r, member.id);
  const problem = first instanceof Error ? first.message : "no answer";
  const note = { seat: member.id, phase, problem: problem };
  let value: T;
  let b: MarketingCouncilAnswer;
  try {
    b = await again(problem);
    value = read(member, b);
  } catch (second) {
    r.repairs.push({ ...note, fixed: false });
    throw second;
  }
  b.confirm?.();
  r.repairs.push({ ...note, fixed: true });
  return value;
}

/** A dropped member is replaced once by a fresh member of the same seat,
 * before the council is refused for too few (LEDGER 4xx). */
async function replaced<T>(r: CouncilRun, member: MarketingCouncilMember,
  phase: MarketingCouncilPhase, why: string, system: string,
  prompt: (m: MarketingCouncilMember) => string, read: Reader<T>):
  Promise<{ member: MarketingCouncilMember; value: T } | null> {
  if (r.renewed.has(member.id) || !member.renew || r.ctl.signal.aborted) {
    return null;
  }
  r.renewed.add(member.id);
  const fresh = member.renew();
  const note = { seat: member.id, phase, problem: `replaced by a fresh `
    + `member of the same seat after: ${why}` };
  try {
    const value = await answered(r, fresh, phase, system, prompt(fresh),
      read);
    r.members = r.members.map((m) => (m.id === member.id ? fresh : m));
    r.repairs.push({ ...note, fixed: true });
    return { member: fresh, value };
  } catch (e) {
    if (e instanceof Hold || noTry(e)) throw e;
    r.repairs.push({ ...note, fixed: false });
    return null;
  }
}

/** Asks every member that has not failed; each answer is read by
 * `read`, which throws on a wrong shape. Members run at the same time.
 * Returns what was read, with the member. */
export async function each<T>(r: CouncilRun, phase: MarketingCouncilPhase,
  system: string, prompt: (m: MarketingCouncilMember) => string,
  read: (m: MarketingCouncilMember, a: MarketingCouncilAnswer) => T,
  only?: string | readonly string[]):
  Promise<{ member: MarketingCouncilMember; value: T }[]> {
  const t0 = r.now();
  const all = await Promise.allSettled(r.members.filter((m) =>
    r.seats.get(m.id)?.failures.length === 0
    && (only === undefined
      || [only].flat().includes(m.id))).map(async (member) => {
    const m0 = r.now();
    try {
      return { member, value: await answered(r, member, phase, system,
        prompt(member), read) };
    } catch (e) {
      if (e instanceof Hold || noTry(e)) throw e;
      const why = e instanceof Error ? e.message : "no answer";
      const fresh = await replaced(r, member, phase, why, system, prompt,
        read);
      if (fresh) return fresh;
      failed(r, member.id, phase, why);
      return null;
    } finally {
      const s = r.seats.get(member.id);
      if (s) s.ms += r.now() - m0;
    }
  }));
  r.phaseMs[phase] += r.now() - t0;
  // thrown only now, so that the other members' answers are in
  const out = all.map((x) => {
    if (x.status === "rejected") throw x.reason;
    return x.value;
  });
  return out.filter((x) => x !== null);
}
