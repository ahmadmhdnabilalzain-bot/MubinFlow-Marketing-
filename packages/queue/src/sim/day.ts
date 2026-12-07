// A day on the real queue with scripted units and a clock that moves
// by events (no waiting). The queue's own functions do every claim,
// lease, limit and budget; the only things made up are the arrivals
// and how long a scripted run takes. The heartbeat of a live worker is
// one statement that renews every live lease at each step.
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { claim } from "../claim";
import { execute, takeMore, type ExecDeps, type Handler, type Need } from
  "../execute";
import { setBudget } from "../budget";
import { reserve, setLimits } from "../limits";
import { limitRowsFor } from "../vendor-data";
import { QUEUE_DEFAULTS, type QueueSettings } from "../types";
import { ASSUME, workload, type Script } from "./model";

export type SimOptions = {
  db: SqlRunner; seed: number; existing: number; fresh: number;
  workers: number; slots: number; tier: string;
  /** Milliseconds after midnight at which worker 0 dies, or none. */
  killAt?: number; model?: string; settings?: QueueSettings;
};

export type Start = { id: string; client: string; priority: number;
  kind: string; createdAt: number; at: number; tokens: Script };
export type Sample = { at: number; ready: number; delayed: number;
  running: number; held: number };

export type SimRun = { starts: Start[]; samples: Sample[];
  tally: Record<string, number>; endMs: number; t0: number;
  limits: { requests: number; input: number; output: number };
  states: Record<string, number>; busySlotMs: number;
  takes: { at: number; req: number; inp: number; out: number }[];
  claimMs: number; claims: number };

const MODEL = "claude-fable-5-2";

/** Runs one day; returns what happened. */
export async function simulateDay(o: SimOptions): Promise<SimRun> {
  const t0 = Date.UTC(2026, 11, 6, 20, 0), model = o.model ?? MODEL;
  let T = t0;
  const now = () => T;
  const s = o.settings ?? QUEUE_DEFAULTS;
  const rows = limitRowsFor(model, o.tier, "default");
  await setLimits(o.db, rows);
  const lim = Object.fromEntries(rows.map((x) => [x.dim, x.perMin!]));
  const items = workload(t0, o.existing, o.fresh, o.seed);
  for (let i = 0; i < o.existing; i++) {
    await setBudget(o.db, `old-${i}`, i === 0 ? 2_000_000 : 40_000_000);
  }
  for (let j = 0; j < o.fresh; j++) {
    await setBudget(o.db, `new-${j}`, 90_000_000);
  }
  const run: SimRun = { starts: [], samples: [], tally: {}, endMs: 0, t0,
    limits: { requests: lim.requests ?? 0, input: lim["input-tokens"] ?? 0,
      output: lim["output-tokens"] ?? 0 }, states: {}, busySlotMs: 0,
    takes: [], claimMs: 0, claims: 0 };
  const finish: { at: number; res: () => void; worker: string;
    dur: number; wake?: boolean }[] = [];
  const zombies: (() => void)[] = [];
  let busy = 0;
  const dead = new Set<string>();
  const created = new Map<string, number>();
  const sleepV = (ms: number) => { busy--; return new Promise<void>((res) =>
    finish.push({ at: T + ms, res, worker: "-", dur: 0, wake: true })); };
  const need = (want: Record<string, number>) => ({ vendor:
    `anthropic:${model}`, keyId: "default", want });
  const topUp = async (_id: string, sc: Script) => {
    const ctx = { more: (n: Need) => reserve(o.db, now, n.vendor, n.keyId,
      n.want) };
    const extra = { "input-tokens": Math.max(0, sc.inTok - ASSUME.planIn),
      "output-tokens": Math.max(0, sc.outTok - ASSUME.planOut) };
    run.takes.push({ at: T, req: ASSUME.planRequests - 2, inp: sc.inTok,
      out: sc.outTok });
    if (extra["input-tokens"] + extra["output-tokens"] === 0) return true;
    return takeMore(ctx, need(extra), now, sleepV);
  };
  const handler = (heavy: boolean): Handler => ({
    plan: () => heavy ? { costCeilingMicros: ASSUME.ceilingMicros,
      needs: [{ vendor: `anthropic:${model}`, keyId: "default",
        want: { requests: ASSUME.planRequests,
          "input-tokens": ASSUME.planIn,
          "output-tokens": ASSUME.planOut } }] }
      : { costCeilingMicros: 0, needs: [] },
    run: async (u, ctx) => {
      const sc = u.payload as Script;
      run.starts.push({ id: u.id, client: u.client, priority: u.priority,
        kind: u.kind, createdAt: created.get(u.id) ?? u.createdMs,
        at: T, tokens: sc });
      if (heavy && !await topUp(u.id, sc)) {
        run.tally.cut = (run.tally.cut ?? 0) + 1;
        return { ok: false, cause: "limit", retryable: true };
      }
      busy--;
      await new Promise<void>((res) => finish.push({ at: T + sc.durMs,
        res, worker: u.leaseOwner!, dur: sc.durMs }));
      return { ok: true, costMicros: heavy ? Math.round(
        (Math.min(sc.inTok, ASSUME.planIn) * 8 + sc.outTok * 40)) : 0,
      used: heavy ? [{ requests: ASSUME.planRequests - 2,
        "input-tokens": Math.min(sc.inTok, ASSUME.planIn),
        "output-tokens": Math.min(sc.outTok, ASSUME.planOut) }] : [] };
    } });
  const deps: ExecDeps = { db: o.db, now, settings: s,
    handlers: { "agent-run": handler(true), study: handler(true),
      job: handler(false) } };
  const free = new Map<string, number>();
  for (let w = 0; w < o.workers; w++) free.set(`w${w}`, o.slots);
  const quiet = async () => {
    while (busy > 0) await new Promise((r) => setImmediate(r));
  };
  let next = 0, sampleAt = t0;
  const claims = async (): Promise<boolean> => {
    let any = false;
    for (const [w, n] of free) {
      if (n <= 0 || dead.has(w)) continue;
      const c0 = Date.now();
      const got = await claim(o.db, now, w, n, s);
      run.claimMs += Date.now() - c0;
      run.claims += 1;
      if (got.length === 0) return any;
      any = true;
      free.set(w, n - got.length);
      for (const u of got) {
        busy++;
        void execute(deps, u).then((how) => {
          busy--;
          run.tally[how] = (run.tally[how] ?? 0) + 1;
          if (!dead.has(w)) free.set(w, free.get(w)! + 1);
        });
      }
    }
    return any;
  };
  for (;;) {
    while (next < items.length && items[next]!.at <= T) {
      const it = items[next++]!;
      created.set(it.unit.id, it.at);
      await enqueueAt(o.db, T, it.unit);
    }
    await o.db.query("update queue_units set lease_until_ms = $1 where "
      + "state = 'running' and lease_owner <> all ($2)",
    [T + s.leaseMs, [...dead]]);
    while (await claims()) await quiet();
    await quiet();
    while (sampleAt <= T) { run.samples.push(await sample(o.db, sampleAt));
      sampleAt += 300_000; }
    const wake = await nextWake(o.db, T, items[next]?.at, finish, dead);
    if (wake === null) break;
    T = wake;
    if (o.killAt !== undefined && T >= t0 + o.killAt) dead.add("w0");
    for (const f of finish.filter((x) => x.at <= T)) {
      finish.splice(finish.indexOf(f), 1);
      if (dead.has(f.worker) && f.at >= t0 + (o.killAt ?? Infinity)) {
        zombies.push(f.res);
        continue;
      }
      busy++;
      run.busySlotMs += f.dur;
      f.res();
    }
    await quiet();
  }
  for (const z of zombies) { busy++; z(); }
  await quiet();
  run.endMs = T;
  const st = await o.db.query("select state, count(*) n from queue_units "
    + "group by state");
  for (const r of st.rows) run.states[String(r.state)] = Number(r.n);
  return run;
}

async function enqueueAt(db: SqlRunner, t: number,
  u: import("../types").NewUnit) {
  const { enqueue } = await import("../units");
  await enqueue(db, () => t, u);
}

async function sample(db: SqlRunner, at: number): Promise<Sample> {
  const r = await db.query("select count(*) filter (where state = "
    + "'queued' and not_before_ms <= $1) ready, count(*) filter (where "
    + "state = 'queued' and not_before_ms > $1) delayed, count(*) filter "
    + "(where state = 'running') running, count(*) filter (where state = "
    + "'held') held from queue_units", [at]);
  const x = r.rows[0]!;
  return { at, ready: Number(x.ready), delayed: Number(x.delayed),
    running: Number(x.running), held: Number(x.held) };
}

async function nextWake(db: SqlRunner, t: number, arrival: number |
  undefined, finish: { at: number }[], dead: Set<string>):
Promise<number | null> {
  const c: number[] = [];
  if (arrival !== undefined) c.push(arrival);
  for (const f of finish) c.push(f.at);
  const q = await db.query("select min(not_before_ms) m from queue_units "
    + "where state = 'queued' and not_before_ms > $1", [t]);
  if (q.rows[0]!.m !== null) c.push(Number(q.rows[0]!.m));
  if (dead.size) {
    const l = await db.query("select min(lease_until_ms) m from "
      + "queue_units where state = 'running' and lease_owner = any ($1) "
      + "and lease_until_ms > $2", [[...dead], t]);
    if (l.rows[0]!.m !== null) c.push(Number(l.rows[0]!.m) + 1);
  }
  const ahead = c.filter((x) => x > t);
  const stuck = c.some((x) => x <= t);
  if (stuck) return t + 1;
  return ahead.length ? Math.min(...ahead) : null;
}
