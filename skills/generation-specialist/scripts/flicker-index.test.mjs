import test from "node:test";
import assert from "node:assert/strict";
import { flickerIndex, parseYavg } from "./flicker-index.mjs";

test("a steady series passes and a slow fade is not flicker", () => {
  const steady = Array.from({ length: 48 }, () => 126);
  assert.equal(flickerIndex(steady).verdict, "pass");
  const fade = Array.from({ length: 48 }, (_, i) => 100 + i * 0.5);
  assert.equal(flickerIndex(fade).verdict, "pass");
});

test("alternating frames fail; too few frames and black are edges", () => {
  const bad = Array.from({ length: 48 }, (_, i) => (i % 2 ? 126 : 136));
  assert.equal(flickerIndex(bad).verdict, "fail");
  assert.throws(() => flickerIndex([1, 2, 3]));
  const black = Array.from({ length: 16 }, () => 0);
  assert.match(flickerIndex(black).verdict, /near black/);
  assert.deepEqual(parseYavg("lavfi.signalstats.YAVG=12.5\nx\nlavfi."
    + "signalstats.YAVG=13"), [12.5, 13]);
});
