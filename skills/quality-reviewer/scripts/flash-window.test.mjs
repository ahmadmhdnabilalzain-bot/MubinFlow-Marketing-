import test from "node:test";
import assert from "node:assert/strict";
import { flashWindow } from "./flash-window.mjs";

test("three in a second pass, four fail (25 fps)", () => {
  assert.equal(flashWindow(25, [0, 8, 16]).verdict, "pass");
  const o = flashWindow(25, [0, 6, 12, 18]);
  assert.equal(o.verdict, "fail");
  assert.equal(o.max, 4);
});

test("edge: a flash exactly one second later is outside", () => {
  assert.equal(flashWindow(30, [0, 10, 20, 30]).max, 3);
  assert.equal(flashWindow(30, [0, 10, 20, 29]).max, 4);
});

test("unsorted input, no flashes, bad fps", () => {
  assert.equal(flashWindow(24, [40, 0, 10, 20]).max, 3);
  assert.equal(flashWindow(24, []).verdict, "pass");
  assert.throws(() => flashWindow(0, [1]));
});
