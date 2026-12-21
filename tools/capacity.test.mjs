import test from "node:test";
import assert from "node:assert/strict";
import { defaultInputs } from "./lib/capacity-inputs.mjs";
import { orderPlan, takesOf } from "./lib/capacity-plan.mjs";
import { earliestReady, runScenario } from "./lib/capacity.mjs";
import { Rate } from "./lib/capacity-rate.mjs";
import { monthHours, scenarioOrders } from "./lib/capacity-orders.mjs";

const H = 3_600_000;
const social = (pkg, id = "o") => ({ id, client: id, kind: "social", pkg,
  paidAtMs: 0 });
const fixed = () => {
  const inp = defaultInputs();
  inp.perClient = { "agent-run": 6, "finish-act": 6 };
  return inp;
};

test("takes of a reel add up to the mean over whole shots", () => {
  const t = takesOf(9, 2.5);
  assert.equal(t.reduce((a, b) => a + b, 0), 23);
  assert.ok(t.every((x) => x === 2 || x === 3));
});

test("a month holds every piece of its package, 16 and 30", () => {
  const inp = defaultInputs();
  for (const [pkg, n] of [[1, 16], [2, 30]]) {
    const steps = orderPlan(social(pkg), inp, true);
    assert.equal(steps.filter((s) => s.type === "publish").length, n);
    const clips = steps.filter((s) => s.type === "clip").length;
    const reels = pkg === 1 ? 4 : 8;
    assert.equal(clips, reels * 23);
  }
});

test("side by side or in a line, a plan has the same steps", () => {
  const inp = defaultInputs();
  const a = orderPlan(social(2), inp, true).length;
  const b = orderPlan(social(2), inp, false).length;
  assert.equal(a, b);
});

test("every step waits for the steps before it", () => {
  const steps = orderPlan(social(1), defaultInputs(), true);
  const ids = new Set(steps.map((s) => s.id));
  for (const s of steps) for (const a of s.after) assert.ok(ids.has(a));
});

test("one client with room is ready well inside 24 hours", () => {
  const inp = fixed();
  const r = earliestReady({ nowMs: 0, pkg: 2, inputs: inp });
  assert.ok(r.hours < 2, `${r.hours}`);
  assert.equal(r.within24h, true);
  assert.equal(r.firstDayMs, 72 * H);
});

test("a full queue pushes the month past 24 hours and the first day",
  () => {
    const inp = defaultInputs();
    const open = scenarioOrders(50, { websites: 0, logos: 0 });
    const r = earliestReady({ nowMs: H, pkg: 2, open, inputs: inp,
      policy: { parallel: false, lend: 0 } });
    assert.equal(r.within24h, false);
    assert.equal(r.firstDayMs, r.readyMs + 72 * H);
  });

test("more work in the queue never makes a month earlier", () => {
  const inp = fixed();
  let last = 0;
  for (const n of [0, 5, 10, 20]) {
    const open = scenarioOrders(n, { websites: 0, logos: 0 });
    const r = earliestReady({ nowMs: H / 2, pkg: 1, open, inputs: inp });
    assert.ok(r.hours >= last - 1e-9, `${n}: ${r.hours} < ${last}`);
    last = r.hours;
  }
});

test("a vendor's calls a minute slow a month down", () => {
  const slow = fixed(), quick = fixed();
  slow.slotsPerInstance = 64; quick.slotsPerInstance = 64;
  slow.vendors.video.perMin = 2;
  const a = earliestReady({ nowMs: 0, pkg: 1, inputs: slow }).hours;
  const b = earliestReady({ nowMs: 0, pkg: 1, inputs: quick }).hours;
  assert.ok(a > b * 2, `${a} vs ${b}`);
});

test("more machines give a month sooner when the machines bind", () => {
  const few = fixed(), many = fixed();
  few.chromiumPerInstance = 1; few.ffmpegPerInstance = 1;
  many.chromiumPerInstance = 8; many.ffmpegPerInstance = 8;
  const a = earliestReady({ nowMs: 0, pkg: 2, inputs: few }).hours;
  const b = earliestReady({ nowMs: 0, pkg: 2, inputs: many }).hours;
  assert.ok(a >= b);
});

test("a rate window frees a call when the oldest one leaves it", () => {
  const r = new Rate({ requests: 2 });
  r.take(0, { requests: 1 }); r.take(10_000, { requests: 1 });
  assert.equal(r.when(20_000, { requests: 1 }), 60_000);
  assert.equal(r.when(70_000, { requests: 1 }), 70_000);
  assert.equal(r.when(0, { requests: 3 }), Infinity);
});

test("a new client is not starved by fifty big ones (fair turns)", () => {
  const inp = fixed();
  inp.instances = 2;
  const open = scenarioOrders(50, { websites: 0, logos: 0 })
    .map((o) => ({ ...o, pkg: 2, paidAtMs: 0 }));
  const mine = { id: "late", client: "late", kind: "social", pkg: 1,
    paidAtMs: 0 };
  const sim = runScenario([...open, mine], inp, { parallel: true,
    lend: 12 });
  const mhours = open.map((o) => sim.finish.get(o.id) / H)
    .sort((a, b) => a - b);
  const late = sim.finish.get("late") / H;
  assert.ok(late < mhours[Math.floor(mhours.length / 2)],
    `late ${late} median ${mhours[25]}`);
});

test("the median and the worst month are read in order", () => {
  const inp = fixed();
  const orders = scenarioOrders(10);
  const m = monthHours(runScenario(orders, inp), orders);
  assert.ok(m.min <= m.p50 && m.p50 <= m.p95 && m.p95 <= m.max);
});
