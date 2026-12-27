// Running one unit a worker holds: the budget, then each vendor's
// limit (a refusal puts the unit back with its earliest time, never as
// a failure), then the handler, then the settling of what was really
// used. The unit's kind picks the handler; the handler is the only part
// that knows what the work is.
import { untilFree } from "../../../tools/lib/file-lock.mjs";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { reserveBudget, settleBudget, DEFAULT_DAILY_MICROS } from
  "./budget";
import {
  alertOnce, complete, fail, heartbeat, hold, putBack, taken,
} from "./lease";
import { refund, reserve, slowDown, type Reserved, type Want } from
  "./limits";
import { gulfDay, QUEUE_DEFAULTS, type Clock, type QueueSettings, type
  Unit } from "./types";

/** What a vendor is asked for, by one unit. */
export type Need = { vendor: string; keyId: string; want: Want };

/** What a unit's run may use at most, known before it starts. */
export type Plan = { needs: Need[]; costCeilingMicros: number };

export type Outcome =
  | { ok: true; result?: unknown; costMicros?: number; used?: Want[] }
  | { ok: false; cause: string; retryable?: boolean; costMicros?: number;
    slowDown?: { vendor: string; keyId: string; retryAfterSec?: number } };

/** What a handler is given besides the unit. */
export type RunContext = {
  /** Takes more from a vendor in the middle of a run: granted, or the
   * time it may be asked again (the run waits; see `takeMore`). */
  more(need: Need): Promise<Reserved>;
};

export interface Handler {
  plan(u: Unit): Plan;
  run(u: Unit, ctx: RunContext): Promise<Outcome>;
  /** Told when the queue ends a unit as failed, whether its run said
   * so or its worker went silent too often: the one place that can
   * still write the unit's result for whoever waits on it. */
  gaveUp?(u: Unit, cause: string): Promise<void>;
}

/** The payment gate's answer for a unit that would spend. */
export type SpendAnswer = { ok: true } | { ok: false; reason: string };

export type ExecDeps = {
  /** Asked before any unit that spends; unpaid holds it with the
   * reason. Unset: every unit runs (tests of other things). */
  maySpend?: (u: Unit) => Promise<SpendAnswer>;
  /** Told when a unit fails for good, with the cause, to alert. */
  onStopped?: (u: Unit, cause: string) => Promise<void>;
  db: SqlRunner; now: Clock; handlers: Record<string, Handler>;
  settings?: QueueSettings; budgetFallback?: number;
  /** Starts a heartbeat for a unit; returns the way to stop it. */
  beat?: (u: Unit) => () => void;
};

/** What happened to a unit, for the caller's tally. */
export type Executed = "done" | "failed" | "retry" | "put-back" | "held"
| "lost";

async function takeAll(d: ExecDeps, needs: Need[]):
Promise<{ got: { n: Need; r: Extract<Reserved, { ok: true }> }[];
  refused?: Extract<Reserved, { ok: false }> }> {
  const got: { n: Need; r: Extract<Reserved, { ok: true }> }[] = [];
  for (const n of needs) {
    const r = await reserve(d.db, d.now, n.vendor, n.keyId, n.want);
    if (!r.ok) return { got, refused: r };
    got.push({ n, r });
  }
  return { got };
}

async function giveBack(d: ExecDeps, got: { n: Need;
  r: { sec: number } }[], used?: Want[]) {
  for (const [i, g] of got.entries()) {
    const spent = used?.[i] ?? g.n.want;
    const give: Want = {};
    for (const [dim, a] of Object.entries(g.n.want)) {
      give[dim] = a - Math.min(a, spent[dim] ?? a);
    }
    await refund(d.db, g.n.vendor, g.n.keyId, g.r.sec, give);
  }
}

/** Runs one unit to its end; says what became of it. */
export async function execute(d: ExecDeps, u: Unit): Promise<Executed> {
  const s = d.settings ?? QUEUE_DEFAULTS;
  const h = d.handlers[u.kind];
  if (!h) {
    const cause = `no handler for ${u.kind}`;
    if (await fail(d.db, d.now, u, cause, false, s)) {
      await stopped(d, u, cause);
    }
    return "failed";
  }
  const plan = h.plan(u), day = gulfDay(d.now());
  if (d.maySpend && (plan.costCeilingMicros > 0
    || plan.needs.length > 0)) {
    const g = await d.maySpend(u);
    if (!g.ok) {
      await hold(d.db, u, g.reason);
      return "held";
    }
  }
  const fb = d.budgetFallback ?? DEFAULT_DAILY_MICROS;
  if (plan.costCeilingMicros > 0) {
    await reserveBudget(d.db, u.client, day, plan.costCeilingMicros, fb);
  }
  const free = () => plan.costCeilingMicros > 0 ? settleBudget(d.db,
    u.client, day, plan.costCeilingMicros, 0) : Promise.resolve();
  const t = await takeAll(d, plan.needs);
  if (t.refused) {
    // nothing was used: what was taken before the refusal goes back whole
    await giveBack(d, t.got, t.got.map((g) => Object.fromEntries(
      Object.keys(g.n.want).map((dim) => [dim, 0]))));
    await free();
    if (t.refused.impossible) {
      await hold(d.db, u, `limit: ${t.refused.why}`);
      return "held";
    }
    await putBack(d.db, u, t.refused.atMs, `limit: ${t.refused.why}`);
    return "put-back";
  }
  return finish(d, u, h, plan, t.got, s, day);
}

async function finish(d: ExecDeps, u: Unit, h: Handler, plan: Plan,
  got: { n: Need; r: { sec: number } }[], s: QueueSettings,
  day: string): Promise<Executed> {
  const stop = d.beat?.(u);
  const ctx: RunContext = { more: (n) => reserve(d.db, d.now, n.vendor,
    n.keyId, n.want) };
  let out: Outcome;
  // a lock a dead server left is waited out, without holding the process
  try { out = await untilFree(() => h.run(u, ctx)); } catch (e) {
    out = { ok: false, retryable: true,
      cause: e instanceof Error ? e.message : "threw" };
  }
  stop?.();
  const used = out.ok ? out.used : undefined;
  await giveBack(d, got, used);
  if (plan.costCeilingMicros > 0) {
    // the day it was reserved on; the real cost, over the figure too (4ys)
    await settleBudget(d.db, u.client, day, plan.costCeilingMicros,
      out.costMicros ?? 0);
  }
  if (!out.ok && out.slowDown) {
    const w = out.slowDown;
    await slowDown(d.db, d.now, w.vendor, w.keyId, w.retryAfterSec);
  }
  if (out.ok) {
    return await complete(d.db, d.now, u, out.result) ? "done" : "lost";
  }
  const ok = await fail(d.db, d.now, u, out.cause, out.retryable ?? false,
    s);
  if (!ok) return "lost";
  if (out.retryable && u.attempts <= s.retryMs.length) return "retry";
  await stopped(d, u, out.cause);
  return "failed";
}

/** A unit ended as failed: its handler writes what it must, and the
 * alert is filed, once. Neither undoes the unit's end when it fails; an end
 * the handler could not take, or that no handler here is for, stays untold
 * and a later claim tells it. */
export async function stopped(d: ExecDeps, u: Unit, cause: string) {
  const h = d.handlers[u.kind];
  const took = h !== undefined && await Promise.resolve(h.gaveUp?.(u, cause))
    .then(() => true, () => false);
  if (took) await taken(d.db, u.id).catch(() => undefined);
  if (await alertOnce(d.db, u.id).catch(() => true)) {
    await d.onStopped?.(u, cause).catch(() => undefined);
  }
}

/** A heartbeat on the real clock, a third of a lease apart. */
export function intervalBeat(db: SqlRunner, now: Clock,
  s: QueueSettings = QUEUE_DEFAULTS): (u: Unit) => () => void {
  return (u) => {
    const t = setInterval(() => { void heartbeat(db, now, u, s)
      .catch(() => undefined); }, s.leaseMs / 3);
    return () => clearInterval(t);
  };
}

/** Takes more in the middle of a run, waiting for the vendor's room up
 * to `maxWaitMs` altogether; false when it did not come. */
export async function takeMore(ctx: RunContext, need: Need, now: Clock,
  sleep: (ms: number) => Promise<void>, maxWaitMs = 300_000):
Promise<boolean> {
  const until = now() + maxWaitMs;
  for (;;) {
    const r = await ctx.more(need);
    if (r.ok) return true;
    if (r.impossible || r.atMs > until) return false;
    await sleep(Math.max(0, r.atMs - now()));
  }
}
