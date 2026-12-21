// The queue as a model: units wait for a slot, take their client's
// turn in order, then wait for the vendor or machine they need while
// they hold the slot. The same rules as packages/queue claim.ts and the
// harness's resource gates; no database, so a month can be asked in
// milliseconds (`earliestReady`).
import { capOf } from "./capacity-inputs.mjs";
import { orderPlan, unitKindOf } from "./capacity-plan.mjs";
import { ratesOf, wantOf } from "./capacity-rate.mjs";

export class Sim {
  constructor(inp, o) {
    this.inp = inp; this.o = o; this.t = 0; this.seq = 0;
    this.slots = inp.instances * inp.slotsPerInstance;
    this.inUse = 0; this.ev = []; this.ready = new Map();
    this.run = new Map(); this.turn = new Map(); this.deps = new Map();
    this.res = new Map(); this.rates = ratesOf(inp);
    this.finish = new Map(); this.left = new Map(); this.stat = {
      busy: {}, wait: {}, queueWait: [], peak: {} };
  }

  push(at, fn) { this.ev.push({ at, n: this.seq++, fn }); }

  add(order) {
    const steps = orderPlan(order, this.inp, this.o.parallel);
    this.left.set(order.id, steps.length);
    for (const s of steps) {
      s.order = order; this.deps.set(s.id, { s, n: s.after.length });
    }
    for (const s of steps) for (const a of s.after) {
      this.deps.get(a).next = [...(this.deps.get(a).next ?? []), s.id];
    }
    this.push(order.paidAtMs, () => steps.filter((s) => !s.after.length)
      .forEach((s) => this.release(s)));
  }

  release(s) {
    s.at = this.t;
    const q = this.ready.get(s.client) ?? [];
    q.push(s); this.ready.set(s.client, q);
  }

  cnt(c, k) { return this.run.get(`${c}|${k ?? ""}`) ?? 0; }
  bump(c, k, d) {
    for (const key of [`${c}|`, `${c}|${k}`]) {
      this.run.set(key, (this.run.get(key) ?? 0) + d);
    }
  }

  within(c, s) {
    const cap = this.inp.perClient[unitKindOf(s)] ?? 99;
    return this.cnt(c) < this.inp.perClientAll && this.cnt(c, unitKindOf(s))
      < cap;
  }

  /** The next step to claim: within caps, else lent (no one else
   * waits within caps), the client served longest ago first. */
  pick() {
    for (const lend of [false, true]) {
      if (lend && !this.o.lend) return null;
      const c = [...this.ready].filter(([cl, q]) => q.length
        && (lend ? this.cnt(cl) < this.o.lend
          : this.within(cl, q[0]))).sort((a, b) =>
        (this.turn.get(a[0]) ?? -1) - (this.turn.get(b[0]) ?? -1)
        || a[1][0].at - b[1][0].at)[0];
      if (c) return c;
    }
    return null;
  }

  dispatch() {
    while (this.inUse < this.slots) {
      const c = this.pick();
      if (!c) return;
      const s = c[1].shift();
      this.turn.set(c[0], this.seq++);
      this.inUse++; this.bump(c[0], unitKindOf(s), 1);
      this.stat.queueWait.push(this.t - s.at);
      this.want(s);
    }
  }

  state(res) {
    if (!this.res.has(res)) this.res.set(res, { n: 0, q: [], woke: -1 });
    return this.res.get(res);
  }

  want(s) {
    s.claimed = this.t; this.state(s.res).q.push(s); this.pump(s.res);
  }

  pump(res) {
    const st = this.state(res), cap = capOf(res, this.inp);
    while (st.q.length && st.n < cap) {
      const s = st.q[0], rate = this.rates[res];
      const at = rate ? rate.when(this.t, wantOf(s)) : this.t;
      if (at > this.t) {
        if (at < Infinity && st.woke !== at) {
          st.woke = at; this.push(at, () => this.pump(res));
        }
        return;
      }
      st.q.shift(); st.n++; rate?.take(this.t, wantOf(s));
      this.begin(s);
    }
  }

  begin(s) {
    const secs = this.inp.waits[s.type] * 1000;
    const b = this.stat.busy;
    b[s.res] = (b[s.res] ?? 0) + secs;
    this.stat.wait[s.res] = (this.stat.wait[s.res] ?? 0)
      + this.t - s.claimed;
    this.push(this.t + secs, () => this.end(s));
  }

  end(s) {
    this.state(s.res).n--; this.inUse--;
    this.bump(s.client, unitKindOf(s), -1);
    const d = this.deps.get(s.id);
    for (const id of d.next ?? []) {
      const x = this.deps.get(id);
      if (--x.n === 0) this.release(x.s);
    }
    const left = this.left.get(s.order.id) - 1;
    this.left.set(s.order.id, left);
    if (left === 0) this.finish.set(s.order.id, this.t);
    this.pump(s.res);
  }

  go() {
    while (this.ev.length) {
      this.ev.sort((a, b) => a.at - b.at || a.n - b.n);
      const at = this.ev[0].at;
      this.t = at;
      while (this.ev.length && this.ev[0].at === at) this.ev.shift().fn();
      this.dispatch();
    }
    return this;
  }
}
