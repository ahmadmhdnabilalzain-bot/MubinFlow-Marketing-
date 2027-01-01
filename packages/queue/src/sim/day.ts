// A day on the real queue with scripted units and a clock that moves
// by events (no waiting). The queue's own functions do every claim,
// lease, limit and budget; the only things made up are the arrivals
// and how long a scripted run takes. The heartbeat of a live worker is
// one statement that renews every live lease at each step.
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { claim } from "../claim";
import {
  execute, takeMore, type ExecDeps, type Handler, type Need,
} from "../execute";
import { setBudget } from "../budget";
import { reserve, setLimits } from "../limits";
import { limitRowsFor } from "../vendor-data";
import { enqueue } from "../units";
import { QUEUE_DEFAULTS, type NewUnit, type QueueSettings } from
  "../types";
import { ASSUME, workload, type Item, type Script } from "./model";
import { SONNET }
  from "../../../../tools/lib/claude-pair.mjs";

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

type Wait = { at: number; res: () => void; worker: string; dur: number };

/** Runs one day; returns what happened. */
export async function simulateDay(o: SimOptions): Promise<SimRun> {
  const day = new Day(o);
  await day.setup();
  await day.loop();
  return day.finish();
}

class Day {
  T: number;
  readonly t0 = Date.UTC(2026, 11, 6, 20, 0);
  private s: QueueSettings;
  private model: string;
  private items: Item[];
  private run: SimRun;
  private waits: Wait[] = [];
  private zombies: (() => void)[] = [];
  private dead = new Set<string>();
  private created = new Map<string, number>();
  private free = new Map<string, number>();
  private busy = 0;
  private next = 0;
  private sampleAt: number;
  private deps!: ExecDeps;
  readonly now = () => this.T;

  constructor(private o: SimOptions) {
    this.T = this.t0;
    this.sampleAt = this.t0;
    this.s = o.settings ?? QUEUE_DEFAULTS;
    this.model = o.model ?? SONNET;
    this.items = workload(this.t0, o.existing, o.fresh, o.seed);
    this.run = { starts: [], samples: [], tally: {}, endMs: 0, t0: this.t0,
      limits: { requests: 0, input: 0, output: 0 }, states: {},
      busySlotMs: 0, takes: [], claimMs: 0, claims: 0 };
    for (let w = 0; w < o.workers; w++) this.free.set(`w${w}`, o.slots);
  }

  async setup() {
    const rows = limitRowsFor(this.model, this.o.tier, "default");
    await setLimits(this.o.db, rows);
    const lim = Object.fromEntries(rows.map((x) => [x.dim, x.perMin!]));
    this.run.limits = { requests: lim.requests ?? 0,
      input: lim["input-tokens"] ?? 0, output: lim["output-tokens"] ?? 0 };
    for (let i = 0; i < this.o.existing; i++) {
      await setBudget(this.o.db, `old-${i}`, i === 0 ? 2_000_000
        : 40_000_000);
    }
    for (let j = 0; j < this.o.fresh; j++) {
      await setBudget(this.o.db, `new-${j}`, 90_000_000);
    }
    this.deps = { db: this.o.db, now: this.now, settings: this.s,
      handlers: { "agent-run": this.handler(true),
        study: this.handler(true), job: this.handler(false) } };
  }

  private need(want: Record<string, number>): Need {
    return { vendor: `anthropic:${this.model}`, keyId: "default", want };
  }

  /** Sleeps in virtual time: parks the unit until the clock gets there. */
  private park(ms: number, worker: string, dur = 0): Promise<void> {
    this.busy--;
    return new Promise<void>((res) => this.waits.push({
      at: this.T + ms, res, worker, dur }));
  }

  private async topUp(sc: Script): Promise<boolean> {
    const ctx = { more: (n: Need) => reserve(this.o.db, this.now,
      n.vendor, n.keyId, n.want) };
    const extra = { "input-tokens": Math.max(0, sc.inTok - ASSUME.planIn),
      "output-tokens": Math.max(0, sc.outTok - ASSUME.planOut) };
    this.run.takes.push({ at: this.T, req: ASSUME.planRequests - 2,
      inp: sc.inTok, out: sc.outTok });
    if (extra["input-tokens"] + extra["output-tokens"] === 0) return true;
    return takeMore(ctx, this.need(extra), this.now,
      (ms) => this.park(ms, "-"));
  }

  private handler(heavy: boolean): Handler {
    const want = { requests: ASSUME.planRequests,
      "input-tokens": ASSUME.planIn, "output-tokens": ASSUME.planOut };
    return {
      plan: () => heavy ? { costCeilingMicros: ASSUME.ceilingMicros,
        needs: [this.need(want)] } : { costCeilingMicros: 0, needs: [] },
      run: async (u) => {
        const sc = u.payload as Script;
        this.run.starts.push({ id: u.id, client: u.client, kind: u.kind,
          priority: u.priority, tokens: sc, at: this.T,
          createdAt: this.created.get(u.id) ?? u.createdMs });
        if (heavy && !await this.topUp(sc)) {
          this.run.tally.cut = (this.run.tally.cut ?? 0) + 1;
          return { ok: false, cause: "limit", retryable: true };
        }
        await this.park(sc.durMs, u.leaseOwner!, sc.durMs);
        return heavy ? this.spent(sc)
          : { ok: true, done: true, costMicros: 0 };
      } };
  }

  private spent(sc: Script) {
    const input = Math.min(sc.inTok, ASSUME.planIn);
    return { ok: true as const, done: true as const,
      costMicros: Math.round(input * 8
      + sc.outTok * 40), used: [{ requests: ASSUME.planRequests - 2,
      "input-tokens": input,
      "output-tokens": Math.min(sc.outTok, ASSUME.planOut) }] };
  }

  private async quiet() {
    while (this.busy > 0) await new Promise((r) => setImmediate(r));
  }

  private launch(w: string, u: Parameters<typeof execute>[1]) {
    this.busy++;
    void execute(this.deps, u).then((how) => {
      this.busy--;
      this.run.tally[how] = (this.run.tally[how] ?? 0) + 1;
      if (!this.dead.has(w)) this.free.set(w, this.free.get(w)! + 1);
    });
  }

  private async claims(): Promise<boolean> {
    let any = false;
    for (const [w, n] of this.free) {
      if (n <= 0 || this.dead.has(w)) continue;
      const c0 = Date.now();
      const got = await claim(this.o.db, this.now, w, n, this.s);
      this.run.claimMs += Date.now() - c0;
      this.run.claims += 1;
      if (got.length === 0) return any;
      any = true;
      this.free.set(w, n - got.length);
      for (const u of got) this.launch(w, u);
    }
    return any;
  }

  private async arrivals() {
    while (this.next < this.items.length
      && this.items[this.next]!.at <= this.T) {
      const it = this.items[this.next++]!;
      this.created.set(it.unit.id, it.at);
      await enqueueAt(this.o.db, this.T, it.unit);
    }
  }

  private async step() {
    await this.arrivals();
    await this.o.db.query("update queue_units set lease_until_ms = $1 "
      + "where state = 'running' and lease_owner <> all ($2)",
    [this.T + this.s.leaseMs, [...this.dead]]);
    while (await this.claims()) await this.quiet();
    await this.quiet();
    while (this.sampleAt <= this.T) {
      this.run.samples.push(await sample(this.o.db, this.sampleAt));
      this.sampleAt += 300_000;
    }
  }

  private async advance(to: number) {
    this.T = to;
    const kill = this.o.killAt;
    if (kill !== undefined && this.T >= this.t0 + kill) this.dead.add("w0");
    for (const f of this.waits.filter((x) => x.at <= this.T)) {
      this.waits.splice(this.waits.indexOf(f), 1);
      if (this.dead.has(f.worker) && f.at >= this.t0 + (kill ?? Infinity)) {
        this.zombies.push(f.res);
        continue;
      }
      this.busy++;
      this.run.busySlotMs += f.dur;
      f.res();
    }
    await this.quiet();
  }

  async loop() {
    for (;;) {
      await this.step();
      const wake = await nextWake(this.o.db, this.T,
        this.items[this.next]?.at, this.waits, this.dead);
      if (wake === null) return;
      await this.advance(wake);
    }
  }

  async finish(): Promise<SimRun> {
    for (const z of this.zombies) { this.busy++; z(); }
    await this.quiet();
    this.run.endMs = this.T;
    const st = await this.o.db.query("select state, count(*) n from "
      + "queue_units group by state");
    for (const r of st.rows) this.run.states[String(r.state)] =
      Number(r.n);
    return this.run;
  }
}

const enqueueAt = async (db: SqlRunner, t: number, u: NewUnit) => {
  await enqueue(db, () => t, u);
};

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
  undefined, waits: { at: number }[], dead: Set<string>):
Promise<number | null> {
  const c: number[] = [];
  if (arrival !== undefined) c.push(arrival);
  for (const f of waits) c.push(f.at);
  const q = await db.query("select min(not_before_ms) m from queue_units "
    + "where state = 'queued' and not_before_ms > $1", [t]);
  if (q.rows[0]!.m !== null) c.push(Number(q.rows[0]!.m));
  if (dead.size) {
    const l = await db.query("select min(lease_until_ms) m from "
      + "queue_units where state = 'running' and lease_owner = any ($1) "
      + "and lease_until_ms > $2", [[...dead], t]);
    if (l.rows[0]!.m !== null) c.push(Number(l.rows[0]!.m) + 1);
  }
  if (c.some((x) => x <= t)) return t + 1;
  return c.length ? Math.min(...c) : null;
}
