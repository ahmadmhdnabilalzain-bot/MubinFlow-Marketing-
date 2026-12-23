// What each idempotency key has done so far, kept so that a writing
// call acts once however often it is called. A key's entry holds the
// shape of the call (a repeat with another shape is refused), the
// steps already taken (a container's id), and the first outcome.
import { createHash, randomUUID } from "node:crypto";
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
} from "@payroll/marketing/marketing";
import type { LiCtx } from "./ctx";
import type { Code } from "./api";

/** The first outcome of a call: a success, or a refusal that no
 * repetition could change. */
export type Outcome =
  | { ok: true; value: Record<string, unknown> }
  | { ok: false; code: Code; message: string };

export type Entry = {
  /** A hash of what the call asked for. */
  shape: string; op: string;
  /** Steps taken so far, by name (a container, an upload). */
  steps: Record<string, string>;
  outcome?: Outcome;
  /** Who holds the key, and until when (ms): a holder's lease. */
  owner?: string; until?: number;
};

/** A keyed memory for each client. The default forgets on restart. */
export interface LiLedger {
  get(client: string, key: string): Promise<Entry | undefined>;
  put(client: string, key: string, e: Entry): Promise<void>;
  /** Takes the key with a lease, in one conditional write: stored if
   * absent; refused if an entry has an outcome, or a lease held by
   * another owner that has not passed at `now`; a lapsed lease is
   * taken over with its steps kept. A durable ledger must make it
   * atomic; without it the connector acts once per process only. */
  claim?(client: string, key: string, entry: Entry, now: number):
  Promise<{ mine: boolean; entry: Entry }>;
}

/** The default ledger: in memory. */
export function memoryLedger(): LiLedger {
  const m = new Map<string, string>();
  return {
    get: async (c, k) => {
      const v = m.get(`${c}\n${k}`);
      return v ? JSON.parse(v) as Entry : undefined;
    },
    put: async (c, k, e) => { m.set(`${c}\n${k}`, JSON.stringify(e)); },
    claim: async (c, k, entry, now) => {
      const v = m.get(`${c}\n${k}`);
      const have = v ? JSON.parse(v) as Entry : undefined;
      const put = (e: Entry) => m.set(`${c}\n${k}`, JSON.stringify(e));
      if (!have) { put(entry); return { mine: true, entry }; }
      const held = have.until !== undefined && have.until > now
        && have.owner !== undefined && have.owner !== entry.owner;
      if (have.outcome || held) return { mine: false, entry: have };
      const took: Entry = { ...have, owner: entry.owner!,
        until: entry.until! };
      put(took);
      return { mine: true, entry: took };
    },
  };
}

/** A hash of a call's input, without its key. */
export function shapeOf(op: string, input: unknown): string {
  const sort = (v: unknown): unknown => Array.isArray(v) ? v.map(sort)
    : v && typeof v === "object" ? Object.fromEntries(Object.entries(v)
      .sort(([a], [b]) => a < b ? -1 : 1).map(([k, x]) => [k, sort(x)]))
      : v;
  const { idempotencyKey: _k, ...rest } = (input ?? {}) as
    Record<string, unknown>;
  return createHash("sha256").update(op + JSON.stringify(sort(rest)))
    .digest("hex");
}

/** Where a step of a keyed call can note what it has done. */
export type Steps = {
  get(name: string): string | undefined;
  set(name: string, value: string): Promise<void>;
};

type Result = MarketingAnswer<Record<string, unknown>, Code>;
/** The shape each running call was started with. */
const shapes = new WeakMap<Promise<unknown>, string>();
/** Refusals that left the platform untouched, or whose outcome is not
 * known (no answer): a repeat with the key may try again. An answer
 * of LinkedIn's own ("LinkedIn said:") is final. */
const repeatable = (r: { code: Code; message: string }) =>
  ["rate-limited", "token-lapsed", "not-linked"].includes(r.code)
  || (r.code === "platform-error"
    && !r.message.startsWith("LinkedIn said:"));

/** Runs `act` once for `key`. A repeat returns the first outcome and
 * touches nothing; the same key for another call is refused; a repeat
 * of a call that stopped part-way resumes from its steps; calls with
 * one key at the same moment share one run. */
export async function once(ctx: LiCtx, client: string, key: string,
  op: string, input: unknown, act: (s: Steps) => Promise<Result>):
  Promise<Result & { replayed?: boolean }> {
  const id = `${client}\n${key}`, shape = shapeOf(op, input);
  const running = ctx.flying.get(id);
  if (running) {
    if (shapes.get(running) !== shape) return marketingRefuse(
      "idempotency-conflict", "that key was used for something else");
    const r = await running as Result;
    return r.ok ? { ...r, replayed: true } : r;
  }
  const job = run(ctx, client, key, op, input, act);
  shapes.set(job, shape);
  ctx.flying.set(id, job);
  try { return await job; } finally { ctx.flying.delete(id); }
}

async function runPlain(ctx: LiCtx, client: string, key: string, op: string,
  input: unknown, act: (s: Steps) => Promise<Result>):
  Promise<Result & { replayed?: boolean }> {
  const shape = shapeOf(op, input);
  const seen = await ctx.ledger.get(client, key);
  if (seen && seen.shape !== shape) {
    return marketingRefuse("idempotency-conflict", "that key was used "
      + "for something else");
  }
  const e: Entry = seen ?? { shape, op, steps: {} };
  if (e.outcome) {
    return e.outcome.ok ? { ...marketingOk(e.outcome.value),
      replayed: true } as never : marketingRefuse(e.outcome.code,
      e.outcome.message);
  }
  if (!seen) await ctx.ledger.put(client, key, e);
  const steps: Steps = { get: (n) => e.steps[n],
    set: async (n, v) => {
      e.steps[n] = v; await ctx.ledger.put(client, key, e);
    } };
  const r = await act(steps);
  if (r.ok) {
    const { ok: _o, ...value } = r;
    e.outcome = { ok: true, value };
  } else if (!repeatable(r)) {
    e.outcome = { ok: false, code: r.code, message: r.message };
  }
  await ctx.ledger.put(client, key, e);
  return r.ok ? { ...r, replayed: false } : r;
}

/** How long a holder keeps a key before another may take it over. */
const LEASE_MS = 10 * 60_000;

async function nowMs(ctx: LiCtx): Promise<number | undefined> {
  const t = await ctx.o.clock.now();
  const ms = t.ok ? Date.parse(t.instant) : Number.NaN;
  return Number.isNaN(ms) ? undefined : ms;
}

/** A ledger with `claim` decides the holder in one conditional write,
 * so two processes sharing it act once; without it, the plain way. */
async function run(ctx: LiCtx, client: string, key: string, op: string,
  input: unknown, act: (s: Steps) => Promise<Result>):
  Promise<Result & { replayed?: boolean }> {
  if (!ctx.ledger.claim) return runPlain(ctx, client, key, op, input, act);
  const shape = shapeOf(op, input);
  const at = await nowMs(ctx);
  if (at === undefined) return marketingRefuse("platform-error",
    "the clock gave no time, so nothing was sent");
  const owner = randomUUID();
  const c = await ctx.ledger.claim(client, key, { shape, op, steps: {},
    owner, until: at + LEASE_MS }, at);
  if (c.entry.shape !== shape) return marketingRefuse(
    "idempotency-conflict", "that key was used for something else");
  const o = c.entry.outcome;
  if (o) return o.ok ? { ...marketingOk(o.value), replayed: true } as never
    : marketingRefuse(o.code, o.message);
  if (!c.mine) return marketingRefuse("platform-error", "that key is in "
    + "use by another call; repeat it shortly");
  const e = c.entry;
  const steps: Steps = { get: (n) => e.steps[n],
    set: async (n, v) => {
      e.steps[n] = v; e.until = (await nowMs(ctx) ?? at) + LEASE_MS;
      await ctx.ledger.put(client, key, e);
    } };
  const r = await act(steps);
  if (r.ok) {
    const { ok: _o, ...value } = r;
    e.outcome = { ok: true, value };
  } else if (!repeatable(r)) {
    e.outcome = { ok: false, code: r.code, message: r.message };
  }
  delete e.until;
  await ctx.ledger.put(client, key, e);
  return r.ok ? { ...r, replayed: false } : r;
}

const UNSURE = ["LinkedIn gave no answer", "LinkedIn answered, try again",
  "LinkedIn's answer was not JSON", "outcome unknown"];
export const unknownOutcome = () => marketingRefuse("platform-error",
  "outcome unknown: look at the account");

/** Notes a write before it goes; a repeat that finds the note with no
 * answer sends nothing. An answer that may follow a write (none, or a
 * server error) keeps the note. */
export async function sendOnce<T extends { ok: boolean }>(st: Steps,
  name: string, f: () => Promise<T>):
  Promise<T | ReturnType<typeof unknownOutcome>> {
  const k = `sending:${name}`;
  if (st.get(k) === "1") return unknownOutcome();
  await st.set(k, "1");
  const r = await f();
  const said = (r as { message?: string }).message ?? "";
  if (r.ok || !UNSURE.some((u) => said.startsWith(u))) await st.set(k, "0");
  return r;
}
