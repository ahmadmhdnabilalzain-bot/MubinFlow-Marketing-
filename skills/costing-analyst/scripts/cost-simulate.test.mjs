import test from "node:test";
import assert from "node:assert/strict";
import { pert, simulate, unitCost, flagAnomalies, rebuildSheet }
  from "./cost-simulate.mjs";

const lines = [
  { name: "film", low: 80, likely: 100, high: 180 },
  { name: "voice", low: 20, likely: 25, high: 40 },
];

test("pert mean weights the likely value four times", () => {
  const r = pert(80, 100, 180);
  assert.equal(Math.round(r.mean * 100) / 100, 110);
  assert.equal(Math.round(r.sd * 100) / 100, 16.67);
});

test("the simulated P80 sits above the sum of likely values", () => {
  const r = simulate(lines, { runs: 5000, seed: 7 });
  assert.equal(r.base, 125);
  assert.ok(r.pAt > r.base && r.contingency > 0);
  assert.deepEqual(r, simulate(lines, { runs: 5000, seed: 7 }));
});

test("edge: a line with low above likely is refused", () => {
  assert.throws(() => simulate([{ name: "x", low: 5, likely: 4, high: 9 }]),
    /low <= likely/);
});

test("edge: zero spread gives zero contingency", () => {
  const r = simulate([{ name: "fixed", low: 50, likely: 50, high: 50 }]);
  assert.equal(r.contingency, 0);
});

test("learning curve: 80% curve halves the 20% on each doubling", () => {
  assert.equal(Math.round(unitCost(100, 0.8, 2)), 80);
  assert.equal(Math.round(unitCost(100, 0.8, 4)), 64);
  assert.throws(() => unitCost(100, 1.5, 2));
});

test("anomaly flag finds the runaway day, not the normal ones", () => {
  const f = flagAnomalies([4.1, 3.9, 4.0, 4.2, 3.8, 19.5, 4.0]);
  assert.deepEqual(f.map((o) => o.i), [5]);
  assert.deepEqual(flagAnomalies([2, 2, 2, 2]), []);
});

test("rebuild: the pack's worked sheet prices at AED 2,200", () => {
  const r = rebuildSheet([{ name: "all", qty: 1, unitUsd: 119.78 }]);
  assert.deepEqual(r, { usd: 119.78, aed: 439.89 });
  assert.equal('price' in r, false); // a cost only (4ml)
});

test("edge: rebuild rounds up once and refuses a bad line", () => {
  assert.equal(rebuildSheet([{ name: "x", qty: 2, unitUsd: 0.5 }]).aed,
    3.67);
  assert.throws(() => rebuildSheet([{ name: "x", qty: -1, unitUsd: 1 }]));
});
