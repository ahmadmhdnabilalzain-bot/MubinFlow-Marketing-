import test from "node:test";
import assert from "node:assert/strict";
import { checkSigns, minHeight } from "./sign-size-check.mjs";

test("25 mm per 3 m: 30 m needs 250 mm, a 300 mm sign passes", () => {
  assert.equal(Math.round(minHeight(30)), 250);
  const [r] = checkSigns([{ name: "hall", text_mm: 300, distance_m: 30 }]);
  assert.equal(r.ok, true);
});

test("edge: a moving viewer needs 1.5 times; the same sign now fails", () => {
  const [r] = checkSigns([{ name: "road", text_mm: 300, distance_m: 30,
    moving: true }]);
  assert.equal(r.need, 375);
  assert.equal(r.ok, false);
});

test("edge: zero distance throws; the exact floor passes", () => {
  assert.throws(() => minHeight(0), /distance/);
  const [r] = checkSigns([{ name: "desk", text_mm: 25, distance_m: 3 }]);
  assert.equal(r.ok, true);
});
