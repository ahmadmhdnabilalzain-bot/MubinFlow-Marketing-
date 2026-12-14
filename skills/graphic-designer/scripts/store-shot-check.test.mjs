import test from "node:test";
import assert from "node:assert/strict";
import { check } from "./store-shot-check.mjs";

test("apple: 1290x2796 passes as iphone-large, landscape too", () => {
  assert.equal(check("apple", "iphone-large", 1290, 2796).ok, true);
  assert.equal(check("apple", "iphone-large", 2796, 1290).ok, true);
});

test("edge: a doubled size and an alpha channel both fail", () => {
  const r = check("apple", "iphone-medium", 1180, 2556, { alpha: true });
  assert.equal(r.ok, false);
  assert.equal(r.problems.length, 2);
});

test("google: a side of 4000 or a 9 MB file fails; 1080x1920 passes", () => {
  assert.equal(check("google", "phone", 1080, 1920, { mb: 2 }).ok, true);
  const r = check("google", "phone", 1080, 4000, { mb: 9 });
  assert.equal(r.problems.length, 2);
});

test("edge: an unknown device throws", () => {
  assert.throws(() => check("apple", "watch", 1, 1), /unknown/);
});
