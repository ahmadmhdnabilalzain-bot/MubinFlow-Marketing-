import test from "node:test";
import assert from "node:assert/strict";
import { nineInTen } from "./nine-in-ten.mjs";

test("two assets of 100 at 0.5: sums 200 (.25) 300 (.5) 400 (.25)", () => {
  const o = nineInTen([{ cost: 100, rate: 0.5 }, { cost: 100, rate: 0.5 }]);
  assert.equal(o.expected, 300);
  assert.equal(o.nineInTen, 400);
  assert.equal(o.ceiling, 400);
});

test("sure assets: budget equals the single-attempt sum", () => {
  const o = nineInTen([{ cost: 40, rate: 1 }, { cost: 60, rate: 1 }]);
  assert.equal(o.nineInTen, 100);
  assert.equal(o.expected, 100);
});

test("one risky shot lifts the budget above expected, under ceiling", () => {
  const a = [{ cost: 50, rate: 0.9 }, { cost: 50, rate: 0.9 },
    { cost: 120, rate: 0.4 }];
  const o = nineInTen(a);
  assert.ok(o.nineInTen > o.expected - 1e-9);
  assert.ok(o.nineInTen <= o.ceiling);
  assert.throws(() => nineInTen([{ cost: 10, rate: 2 }]));
});
