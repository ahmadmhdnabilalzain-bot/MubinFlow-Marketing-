import { test } from "node:test";
import assert from "node:assert/strict";
import { simulate, order, triangular, rng } from "./schedule-sim.mjs";

const plan = { tasks: [
  { id: "brief", o: 1, m: 2, p: 3 },
  { id: "shoot", o: 2, m: 4, p: 9, after: ["brief"] },
  { id: "copy", o: 2, m: 3, p: 4, after: ["brief"] },
  { id: "approve", o: 1, m: 2, p: 5, after: ["shoot", "copy"] },
] };

test("same seed, same answer; confidence levels rise", () => {
  const a = simulate(plan, { runs: 4000, seed: 7, due: 8 });
  const b = simulate(plan, { runs: 4000, seed: 7, due: 8 });
  assert.deepEqual(a, b);
  assert.equal(a.single, 8);
  assert.ok(a.p50 <= a.p80 && a.p80 <= a.p90);
  assert.ok(a.p50 > a.single, "a skewed spread finishes later than m");
  assert.ok(a.chanceOfDue < 0.5);
  assert.ok(a.criticality.shoot > a.criticality.copy);
});

test("edge: no spread gives the single-point date every time", () => {
  const flat = { tasks: [
    { id: "a", o: 3, m: 3, p: 3 },
    { id: "b", o: 2, m: 2, p: 2, after: ["a"] },
  ] };
  const s = simulate(flat, { runs: 200, seed: 1, due: 5 });
  assert.equal(s.p50, 5);
  assert.equal(s.p90, 5);
  assert.equal(s.chanceOfDue, 1);
});

test("a loop in the network is refused", () => {
  assert.throws(() => order([
    { id: "a", o: 1, m: 1, p: 1, after: ["b"] },
    { id: "b", o: 1, m: 1, p: 1, after: ["a"] },
  ]), /cycle/);
});

test("bad ranges are refused and the draw stays in range", () => {
  assert.throws(() => simulate({ tasks: [{ id: "a", o: 4, m: 2, p: 3 }] }),
    /o <= m <= p/);
  const r = rng(3);
  for (let i = 0; i < 500; i++) {
    const x = triangular(2, 3, 8, r());
    assert.ok(x >= 2 && x <= 8);
  }
});
