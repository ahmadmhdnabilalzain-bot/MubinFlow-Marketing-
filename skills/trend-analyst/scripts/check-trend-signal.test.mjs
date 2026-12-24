import test from "node:test";
import assert from "node:assert/strict";
import { analyseSeries } from "./check-trend-signal.mjs";

const flat = (n, v, wobble) =>
  Array.from({ length: n }, (_, i) => v + (i % 2 ? wobble : -wobble));

test("2.0 or more on a real base is a sign, never rising", () => {
  const series = [...flat(28, 40, 3), 75, 82, 90, 94, 100, 98, 105];
  const r = analyseSeries(series);
  assert.equal(r.verdict, "sign");
  assert.ok(r.z >= 3 && r.ratio >= 2);
});

test("1.25 to under 2.0 is an early sign", () => {
  const series = [...flat(28, 40, 3), 55, 62, 70, 74, 80, 78, 85];
  const r = analyseSeries(series);
  assert.equal(r.verdict, "early-sign");
  assert.ok(r.z >= 3 && r.ratio >= 1.25 && r.ratio < 2);
});

test("edge: short, tiny and flat series give no false alarm", () => {
  assert.equal(analyseSeries([1, 2, 3]).verdict, "insufficient");
  const tiny = [...flat(28, 1, 1), 9, 9, 9, 9, 9, 9, 9];
  assert.equal(analyseSeries(tiny).verdict, "tiny-base");
  const constant = Array(35).fill(30);
  assert.equal(analyseSeries(constant).verdict, "noise");
});
