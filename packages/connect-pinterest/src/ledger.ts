// What each idempotency key has done so far, kept so that a writing
// call acts once however often it is called. An entry holds the shape
// of the call (a repeat with another shape is refused), the steps
// already taken (an upload) and the first outcome.
import { createHash } from "node:crypto";
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
} from "@payroll/marketing/marketing";
import type { PinCtx } from "./ctx";
import type { Code } from "./call";

/** The first outcome of a call: a success, or a refusal that no
 * repetition could change. */
export type Outcome =
  | { ok: true; value: Record<string, unknown> }
  | { ok: false; code: Code; message: string };

export type Entry = {
  /** A hash of what the call asked for. */
  shape: string; op: string;
  /** Steps taken so far, by name (a media id, an upload). */
  steps: Record<string, string>;
  outcome?: Outcome;
};

/** A keyed memory for each client. */
export interface PinLedger {
  get(client: string, key: string): Promise<Entry | undefined>;
  put(client: string, key: string, e: Entry): Promise<void>;
}

/** The default ledger: in memory, forgotten on restart. This release
 * has no atomic claim: it acts once for each key inside one process. */
export function memoryLedger(): PinLedger {
  const m = new Map<string, string>();
  return {
    get: async (c, k) => {
      const v = m.get(`${c}\n${k}`);
      return v ? JSON.parse(v) as Entry : undefined;
    },
    put: async (c, k, e) => { m.set(`${c}\n${k}`, JSON.stringify(e)); },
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
/** Refusals that show nothing was made. */
const NOT_MADE = ["rate-limited", "token-lapsed", "not-linked"];

/** Notes a call that makes something before it goes. A repeat that
 * finds the note sends nothing; only a refusal that shows nothing was
 * made (the platform's own words, or nothing sent) clears it. */
export async function sendOnce<T extends object>(st: Steps, name: string,
  said: string, f: () => Promise<MarketingAnswer<T, Code>>):
  Promise<MarketingAnswer<T, Code>> {
  const k = `sending:${name}`;
  if (st.get(k)) return marketingRefuse("platform-error", "an earlier "
    + "attempt sent this and its answer was not seen; look at the account "
    + "before sending it again");
  await st.set(k, "1");
  const r = await f();
  if (!r.ok && (NOT_MADE.includes(r.code) || r.message.startsWith(said)
    || r.message.startsWith("the clock"))) await st.set(k, "");
  return r;
}

/** The shape each running call was started with. */
const shapes = new WeakMap<Promise<unknown>, string>();
/** Refusals that left the platform untouched, or whose outcome is not
 * known (no answer): a repeat with the key may try again. An answer
 * of Pinterest's own ("Pinterest said:") is final. */
const repeatable = (r: { code: Code; message: string }) =>
  ["rate-limited", "token-lapsed", "not-linked"].includes(r.code)
  || (r.code === "platform-error"
    && !r.message.startsWith("Pinterest said:"));

/** Runs `act` once for `key`. A repeat returns the first outcome and
 * touches nothing; the same key for another call is refused; a repeat
 * of a call that stopped part-way resumes from its steps; calls with
 * one key at the same moment share one run. */
export async function once(ctx: PinCtx, client: string, key: string,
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

async function run(ctx: PinCtx, client: string, key: string, op: string,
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
