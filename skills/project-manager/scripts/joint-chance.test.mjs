import { test } from "node:test";
import assert from "node:assert/strict";
import { jointChance } from "./joint-chance.mjs";

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} vs ${b}`);

test("independent paths: product", () => {
  const r = jointChance(0.85, 0.7);
  near(r.product, 0.595);
  near(r.lowerOfTwo, 0.7);
  assert.match(r.assumption, /nothing shared/);
});

test("shared approver, percent input, buffer shift", () => {
  const r = jointChance(95, 60, { shared: true, bufferDays: 3 });
  near(r.product, 0.57);
  near(r.promiseAt, 0.57);
  assert.equal(r.dateShiftDays, 3);
  assert.match(r.assumption, /between 57% and 60%/);
});

test("a chance of zero is refused", () => {
  assert.throws(() => jointChance(0, 0.5), /out of range/);
});
