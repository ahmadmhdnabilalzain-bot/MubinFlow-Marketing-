// The real queue under a virtual clock: units are claimed, led and
// limited by packages/queue itself (claim, execute, reserve, put-back);
// only the vendors and machines are fakes that wait as long as the
// inputs say and hold a place while they wait. The clock moves by
// events, so a day takes seconds of real time.
import { createRequire } from "node:module";
import { capOf } from "./capacity-inputs.mjs";
import { orderPlan, unitKindOf } from "./capacity-plan.mjs";
import { wantOf } from "./capacity-rate.mjs";
import { SONNET }
  from './claude-pair.mjs';

const q = await import("../../packages/queue/src/index.ts");
const host = await import("../../packages/host-pg/src/index.ts");
const req = createRequire(new URL("../../packages/queue/package.json",
  import.meta.url));
const { PGlite } = req("@electric-sql/pglite");

/** A queue database in memory, with the queue's tables. */
export async function openDb() {
  const db = host.pgliteRunner(await PGlite.create());
  await q.migrateQueue(db, () => "2026-12-21T00:00:00Z");
  return db;
}

const VENDOR = (res) => res === "model" ? `anthropic:${SONNET}`
  : `fal:${res}`;

/** Limit rows: the model's tier row and each vendor's calls a minute. */
export function limitRows(inp) {
  const rows = q.limitRowsFor(SONNET, inp.tier);
  for (const [res, v] of Object.entries(inp.vendors)) {
    if (res === "model" || !v.perMin) continue;
    rows.push({ vendor: VENDOR(res), keyId: "default", dim: "requests",
      perMin: v.perMin, perDay: null, sourceUrl: "input", readOn: "-" });
  }
  return rows;
}

/** Settings of the queue's caps from the inputs and a policy. */
export function settingsOf(inp, policy) {
  return { ...q.QUEUE_DEFAULTS, perClient: inp.perClientAll,
    kinds: { ...inp.perClient },
    ...(policy.lend ? { lendClient: policy.lend } : {}) };
}

export class Load {
  constructor(db, inp, policy) {
    this.db = db; this.inp = inp; this.policy = policy; this.T = 0;
    this.waits = []; this.busy = 0; this.gates = new Map();
    this.steps = new Map(); this.pending = new Map(); this.left = new Map();
    this.finish = new Map(); this.arrivals = []; this.nextArrival = 0;
    this.stat = { busy: {}, wait: {}, peak: {}, started: 0, slotMs: 0,
      running: 0, peakRun: 0 };
    this.settings = settingsOf(inp, policy);
    this.free = Array.from({ length: inp.instances }, () =>
      inp.slotsPerInstance);
    this.seq = 0;
    this.deps = { db, now: () => this.T, settings: this.settings,
      handlers: { "agent-run": this.handler(), "finish-act":
        this.handler() } };
  }

  now = () => this.T;

  handler() {
    return { plan: (u) => ({ costCeilingMicros: 0, needs:
      this.needs(this.steps.get(u.payload.step)) }),
    run: (u) => this.runStep(this.steps.get(u.payload.step)) };
  }

  needs(s) {
    const v = this.inp.vendors[s.res];
    if (s.res !== "model" && !v?.perMin) return [];
    return [{ vendor: VENDOR(s.res), keyId: "default", want: wantOf(s) }];
  }

  add(order) {
    const steps = orderPlan(order, this.inp, this.policy.parallel);
    this.left.set(order.id, steps.length);
    for (const s of steps) {
      this.steps.set(s.id, s); this.pending.set(s.id, s.after.length);
      s.next = [];
    }
    for (const s of steps) for (const a of s.after) {
      this.steps.get(a).next.push(s.id);
    }
    this.arrivals.push({ at: order.paidAtMs, roots: steps.filter((s) =>
      !s.after.length) });
  }

  async place(s) {
    await q.enqueue(this.db, this.now, { id: s.id, client: s.client,
      kind: unitKindOf(s), priority: 3, payload: { step: s.id } });
  }

  gate(res) {
    if (!this.gates.has(res)) this.gates.set(res, { n: 0, q: [] });
    return this.gates.get(res);
  }

  async acquire(res) {
    const g = this.gate(res), cap = capOf(res, this.inp);
    if (g.n < cap) { g.n++; return; }
    this.busy--;
    const t0 = this.T;
    await new Promise((r) => g.q.push(r));
    this.stat.wait[res] = (this.stat.wait[res] ?? 0) + this.T - t0;
    this.stat.peak[res] = Math.max(this.stat.peak[res] ?? 0, g.q.length);
  }

  release(res) {
    const g = this.gate(res);
    const next = g.q.shift();
    if (next) { this.busy++; next(); } else g.n--;
  }

  park(ms) {
    this.busy--;
    return new Promise((res) => this.waits.push({ at: this.T + ms, res }));
  }

  async runStep(s) {
    await this.acquire(s.res);
    const ms = this.inp.waits[s.type] * 1000;
    this.stat.busy[s.res] = (this.stat.busy[s.res] ?? 0) + ms;
    await this.park(ms);
    this.release(s.res);
    await this.done(s);
    return { ok: true };
  }

  async done(s) {
    for (const id of s.next) {
      const n = this.pending.get(id) - 1;
      this.pending.set(id, n);
      if (n === 0) await this.place(this.steps.get(id));
    }
    const left = this.left.get(s.order.id ?? s.order) - 1;
    this.left.set(s.order, left);
    if (left === 0) this.finish.set(s.order, this.T);
  }

  async quiet() {
    while (this.busy > 0) await new Promise((r) => setImmediate(r));
  }

  async claims() {
    let any = false;
    for (const [w, n] of this.free.entries()) {
      if (n <= 0) continue;
      const got = await q.claim(this.db, this.now, `w${w}`, n,
        this.settings);
      if (!got.length) continue;
      any = true; this.free[w] = n - got.length;
      for (const u of got) this.launch(w, u);
    }
    return any;
  }

  launch(w, u) {
    this.busy++; this.stat.started++;
    this.stat.peakRun = Math.max(this.stat.peakRun, ++this.stat.running);
    void q.execute(this.deps, u).then(() => {
      this.busy--; this.free[w]++; this.stat.running--;
    });
  }

  /** The heartbeat of a live worker: every lease renewed at each step
   * (the worker's own beat does this every third of a lease). */
  async beat() {
    await this.db.query("update queue_units set lease_until_ms = $1 "
      + "where state = 'running'", [this.T + this.settings.leaseMs]);
  }

  async step() {
    await this.beat();
    while (this.nextArrival < this.arrivals.length
      && this.arrivals[this.nextArrival].at <= this.T) {
      for (const s of this.arrivals[this.nextArrival++].roots) {
        await this.place(s);
      }
    }
    while (await this.claims()) await this.quiet();
    await this.quiet();
  }

  async wake() {
    const c = this.waits.map((x) => x.at);
    const a = this.arrivals[this.nextArrival]?.at;
    if (a !== undefined) c.push(a);
    const r = await this.db.query("select min(not_before_ms) m from "
      + "queue_units where state = 'queued' and not_before_ms > $1",
    [this.T]);
    if (r.rows[0].m !== null) c.push(Number(r.rows[0].m));
    return c.length ? Math.max(this.T + 1, Math.min(...c)) : null;
  }

  async go() {
    for (;;) {
      await this.step();
      const to = await this.wake();
      if (to === null) return this;
      this.stat.slotMs += this.stat.running * (to - this.T);
      this.T = to;
      for (const w of this.waits.filter((x) => x.at <= this.T)) {
        this.waits.splice(this.waits.indexOf(w), 1);
        this.busy++; w.res();
      }
      await this.quiet();
    }
  }

  /** How the units ended: all `done`, none lost or failed. */
  async states() {
    const r = await this.db.query("select state, count(*) n, "
      + "sum(lease_losses) lost, sum(attempts) tries from queue_units "
      + "group by state");
    return r.rows.map((x) => ({ state: String(x.state), n: Number(x.n),
      lost: Number(x.lost), tries: Number(x.tries) }));
  }

  /** Waits of the units for a slot: created to first claim, in ms. */
  async queueWaits() {
    const r = await this.db.query("select client, kind, created_ms, "
      + "started_ms from queue_units where started_ms is not null");
    return r.rows.map((x) => ({ client: String(x.client),
      kind: String(x.kind), ms: Number(x.started_ms) - Number(
        x.created_ms) }));
  }
}

/** Runs orders on a fresh queue; the Load holds what happened. */
export async function runReal(orders, inp, policy) {
  const db = await openDb();
  await q.setLimits(db, limitRows(inp));
  const load = new Load(db, inp, policy);
  for (const o of orders) load.add(o);
  await load.go();
  load.waitsOfUnits = await load.queueWaits();
  load.ended = await load.states();
  await db.close();
  return load;
}
