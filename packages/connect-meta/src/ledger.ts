// What each idempotency key has done so far, kept so that a writing
// call acts once however often it is called. A key's entry holds the
// shape of the call (a repeat with another shape is refused), the
// steps already taken (a container's id, "sending" before a request
// that cannot safely be repeated), who holds it now, and the first
// outcome. `claim` is the one atomic operation: of two callers that
// claim a key at the same moment, one holds it.
import { createHash, randomUUID } from "node:crypto";
import {
  marketingOk, marketingRefuse, marketingStoreLedger,
  type MarketingAnswer, type MarketingStoreOps,
} from "@payroll/marketing/marketing";
import type { MetaCtx } from "./ctx";
import type { Code } from "./graph";

/** The first outcome of a call: a success, or a refusal that no
 * repetition could change. */
export type Outcome =
  | { ok: true; value: Record<string, unknown> }
  | { ok: false; code: Code; message: string };

export type Entry = {
  /** A hash of what the call asked for. */
  shape: string; op: string;
  /** Steps taken so far, by name. */
  steps: Record<string, string>;
  outcome?: Outcome;
  /** Who holds the key, and until when (ms): a holder's lease. */
  owner?: string; until?: number;
};

/** A keyed memory for each client. A durable one must make `claim`
 * atomic (one conditional write), as the in-memory one is. */
export interface MetaLedger {
  get(client: string, key: string): Promise<Entry | undefined>;
  put(client: string, key: string, e: Entry): Promise<void>;
  /** Stores `entry` under the key and says it is yours, unless an
   * entry is there that has an outcome, or whose lease (`until`) has
   * not passed at `now` and is held by another owner: then that entry
   * is returned and is not yours. A lapsed lease is taken over, with
   * its steps kept. */
  claim(client: string, key: string, entry: Entry, now: number):
  Promise<{ mine: boolean; entry: Entry }>;
}

/** The default ledger: in memory. */
export function memoryLedger(): MetaLedger {
  const m = new Map<string, string>();
  const at = (c: string, k: string) => `${c}\n${k}`;
  const read = (c: string, k: string) => {
    const v = m.get(at(c, k));
    return v ? JSON.parse(v) as Entry : undefined;
  };
  const write = (c: string, k: string, e: Entry) =>
    m.set(at(c, k), JSON.stringify(e));
  return {
    get: async (c, k) => read(c, k),
    put: async (c, k, e) => { write(c, k, e); },
    claim: async (c, k, entry, now) => {
      const have = read(c, k);
      if (!have) { write(c, k, entry); return { mine: true, entry }; }
      const held = have.until !== undefined && have.until > now
        && have.owner !== undefined && have.owner !== entry.owner;
      if (have.outcome || held) return { mine: false, entry: have };
      const took: Entry = { ...have, owner: entry.owner!,
        until: entry.until! };
      write(c, k, took);
      return { mine: true, entry: took };
    },
  };
}

/** A durable ledger: the Store's, shared by every connector process
 * of the host. Hand it to `createMetaConnector` as `ledger`. */
export function storeLedger(store: MarketingStoreOps,
  now?: () => string): MetaLedger {
  const l = marketingStoreLedger(store, now);
  return { get: l.get as MetaLedger["get"],
    put: l.put as MetaLedger["put"],
    claim: l.lease as MetaLedger["claim"] };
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
  /** Whether a request was sent and no answer is known. */
  pending(): boolean;
  get(name: string): string | undefined;
  set(name: string, value: string): Promise<void>;
};

type Result = MarketingAnswer<Record<string, unknown>, Code>;
const UNKNOWN = "outcome unknown: look at the account";
/** The words of the refusal when a request was sent and no answer
 * is known. It is final. */
export const outcomeUnknown = () =>
  marketingRefuse("platform-error", UNKNOWN);

/** Refusals that left the platform untouched, or whose outcome is not
 * known (no answer): a repeat with the key may try again. An answer
 * of Meta's own ("Meta said:") or an unknown outcome is final. */
const repeatable = (r: { code: Code; message: string }) =>
  ["rate-limited", "token-lapsed", "not-linked"].includes(r.code)
  || (r.code === "platform-error" && !r.message.startsWith("Meta said:")
    && !r.message.startsWith("outcome unknown"));

/** How long a holder keeps a key before another may take it over. */
const LEASE_MS = 10 * 60_000;
const inFlight = (ctx: MetaCtx) => ctx.flying;

/** Runs `act` once for `key`. A repeat returns the first outcome and
 * touches nothing; the same key for another call is refused, even
 * while the first runs; a repeat of a call that stopped part-way
 * resumes from its steps (as does one whose success `settled` says is
 * only part of the work); calls with one key at the same moment, in
 * this process or another sharing the ledger, run once. */
export async function once(ctx: MetaCtx, client: string, key: string,
  op: string, input: unknown, act: (s: Steps) => Promise<Result>,
  settled: (r: Record<string, unknown>) => boolean = () => true):
  Promise<Result & { replayed?: boolean }> {
  const id = `${client}\n${key}`;
  const shape = shapeOf(op, input);
  const running = inFlight(ctx).get(id);
  if (running) {
    if (running.shape !== shape) return conflict();
    const r = await running.job as Result;
    return r.ok ? { ...r, replayed: true } : r;
  }
  const job = run(ctx, client, key, op, shape, act, settled);
  inFlight(ctx).set(id, { shape, job });
  try { return await job; } finally { inFlight(ctx).delete(id); }
}

const conflict = () => marketingRefuse("idempotency-conflict",
  "that key was used for something else");

async function now(ctx: MetaCtx): Promise<number | undefined> {
  const t = await ctx.o.clock.now();
  const ms = t.ok ? Date.parse(t.instant) : Number.NaN;
  return Number.isNaN(ms) ? undefined : ms;
}

async function run(ctx: MetaCtx, client: string, key: string, op: string,
  shape: string, act: (s: Steps) => Promise<Result>,
  settled: (r: Record<string, unknown>) => boolean):
  Promise<Result & { replayed?: boolean }> {
  const at = await now(ctx);
  if (at === undefined) return marketingRefuse("platform-error",
    "the clock gave no time, so nothing was sent");
  const owner = randomUUID();
  const c = await ctx.ledger.claim(client, key, { shape, op, steps: {},
    owner, until: at + LEASE_MS }, at);
  if (c.entry.shape !== shape) return conflict();
  if (c.entry.outcome) {
    const o = c.entry.outcome;
    return o.ok ? { ...marketingOk(o.value), replayed: true } as never
      : marketingRefuse(o.code, o.message);
  }
  if (!c.mine) return marketingRefuse("platform-error", "that key is in "
    + "use by another call; repeat it shortly");
  const e = c.entry;
  const steps: Steps = { get: (n) => e.steps[n],
    pending: () => Object.entries(e.steps).some(([k, v]) =>
      k.startsWith("sending:") && v === "1"),
    set: async (n, v) => {
      e.steps[n] = v; e.until = (await now(ctx) ?? at) + LEASE_MS;
      await ctx.ledger.put(client, key, e);
    } };
  const r = await act(steps);
  if (r.ok) {
    const { ok: _o, ...value } = r;
    // Part done is not an outcome: a repeat does what is left.
    if (settled(value)) e.outcome = { ok: true, value };
  } else if (!repeatable(r)) {
    e.outcome = { ok: false, code: r.code, message: r.message };
  }
  delete e.until;
  await ctx.ledger.put(client, key, e);
  return r.ok ? { ...r, replayed: false } : r;
}

/** Runs a request that cannot safely be sent twice: "sending" is
 * noted first. A repeat that finds it with no answer noted refuses,
 * final, and sends nothing; any answer of Meta's clears it. */
export async function sendOnce<T extends Result>(steps: Steps, name: string,
  f: () => Promise<T>): Promise<T | ReturnType<typeof outcomeUnknown>> {
  // A step name stays within what a durable ledger keeps (80).
  const k = `sending:${name.length > 40 ? createHash("sha256")
    .update(name).digest("hex").slice(0, 16) : name}`;
  if (steps.get(k) === "1") return outcomeUnknown();
  await steps.set(k, "1");
  const r = await f();
  const silent = !r.ok && r.message.startsWith("Meta gave no answer");
  if (!silent) await steps.set(k, "0");
  return r;
}
