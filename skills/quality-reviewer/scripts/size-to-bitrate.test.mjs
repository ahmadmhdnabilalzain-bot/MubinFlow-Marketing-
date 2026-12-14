import test from "node:test";
import assert from "node:assert/strict";
import { sizeToBitrate } from "./size-to-bitrate.mjs";

test("30 s film under a 20 MB cap, 128 kbps audio", () => {
  const o = sizeToBitrate(20, 30, 128, 6);
  assert.ok(Math.abs(o.totalMbps - 5.3333) < 1e-3);
  assert.ok(Math.abs(o.videoMbps - 5.2053) < 1e-3);
  assert.equal(o.verdict, "fail");
});

test("a file equal to the target passes; no audio", () => {
  const o = sizeToBitrate(10, 20, 0, 4);
  assert.equal(o.videoMbps, 4);
  assert.equal(o.verdict, "pass");
});

test("audio that eats the cap is impossible; bad input throws", () => {
  assert.match(sizeToBitrate(1, 100, 100).verdict, /impossible/);
  assert.throws(() => sizeToBitrate(0, 30));
});
