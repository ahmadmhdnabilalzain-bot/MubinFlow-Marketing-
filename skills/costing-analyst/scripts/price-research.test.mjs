import { test } from "node:test";
import assert from "node:assert/strict";
import { parseRows, vanWestendorp, gaborGranger, breakeven, termCost }
  from "./price-research.mjs";

const VW = `too_cheap,cheap,expensive,too_expensive
3,5,12,18
4,6,13,20
2,5,11,16
5,7,14,22
3,6,12,17
4,8,15,24
2,4,10,15
5,8,14,21
3,5,13,19
4,7,12,18
6,9,16,25
3,6,11,17`;

test("van westendorp: four crossings on a fixed sample", () => {
  const r = vanWestendorp(parseRows(VW));
  assert.equal(r.n, 12);
  assert.equal(r.dropped, 0);
  assert.equal(r.ipp, 9.5);
  assert.equal(r.pme, 10);
  assert.equal(r.inverted, false);
});

test("van westendorp: illogical rows are dropped, all bad is an error", () => {
  const rows = parseRows(`too_cheap,cheap,expensive,too_expensive
3,5,12,18
9,5,12,18`);
  assert.equal(vanWestendorp(rows).dropped, 1);
  const bad = parseRows(`too_cheap,cheap,expensive,too_expensive
9,5,12,18`);
  assert.equal(vanWestendorp(bad).error, "no consistent respondents");
});

test("gabor-granger: revenue peak differs from profit peak", () => {
  const rows = [8, 10, 10, 12, 12, 12, 14, 14, 16, 16, 18, 20]
    .map((p) => ({ max_price: p }));
  const r = gaborGranger(rows, 2.5);
  assert.equal(r.revenuePrice, 10);
  assert.equal(r.profitPrice, 12);
  assert.equal(r.edge, false);
});

test("gabor-granger: a peak at the edge of the range is flagged", () => {
  const rows = [10, 10, 10, 10].map((p) => ({ max_price: p }));
  const r = gaborGranger(rows, 0);
  assert.equal(r.revenuePrice, 10);
  assert.equal(r.edge, true);
});

test("break-even lift for a discount on an 80% margin", () => {
  const r = breakeven(0.8, 0.1);
  assert.ok(Math.abs(r.lift - 1 / 7) < 1e-9);
});

test("break-even: a discount at or above the margin never pays back", () => {
  assert.equal(breakeven(0.8, 0.8).lift, Infinity);
});

test("term cost: 75 days at 9% a year, and zero days", () => {
  assert.ok(Math.abs(termCost(75, 0.09).equivalent - 0.01849315) < 1e-6);
  assert.equal(termCost(0, 0.09).equivalent, 0);
});
