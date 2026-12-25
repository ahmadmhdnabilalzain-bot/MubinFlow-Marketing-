import test from "node:test";
import assert from "node:assert/strict";
import { analyseSeries } from "./check-trend-signal.mjs";

const flat = (n, v, wobble) =>
  Array.from({ length: n }, (_, i) => v + (i % 2 ? wobble : -wobble));

const lifted = (last) => [...flat(28, 40, 3), ...Array(7).fill(last)];

test("2.0 or more with a second kind of source is rising", () => {
  const r = analyseSeries(lifted(85), { secondSource: true });
  assert.equal(r.verdict, "rising");
  assert.ok(r.z >= 3 && r.ratio >= 2);
});

test("2.0 or more from one kind of source is an early sign", () => {
  assert.equal(analyseSeries(lifted(85)).verdict, "early-sign");
});

test("1.25 to 2.0 with z of 3 is an early sign, never rising", () => {
  const r = analyseSeries(lifted(72), { secondSource: true });
  assert.equal(r.verdict, "early-sign");
  assert.ok(r.z >= 3 && r.ratio >= 1.25 && r.ratio < 2);
});

test("under 1.25 is not an early sign", () => {
  assert.equal(analyseSeries(lifted(46), { secondSource: true }).verdict,
    "watch");
});

test("edge: short, tiny and flat series give no false alarm", () => {
  assert.equal(analyseSeries([1, 2, 3]).verdict, "insufficient");
  const tiny = [...flat(28, 1, 1), 9, 9, 9, 9, 9, 9, 9];
  assert.equal(analyseSeries(tiny).verdict, "tiny-base");
  const constant = Array(35).fill(30);
  assert.equal(analyseSeries(constant).verdict, "noise");
});

test("only a plain true is a second kind of source", () => {
  for (const secondSource of ["no", "false", 1, {}]) {
    assert.equal(analyseSeries(lifted(85), { secondSource }).verdict,
      "early-sign");
  }
});
