import test from 'node:test';
import assert from 'node:assert/strict';
import { outliers, bh, nProp, nMean, median } from './stat-checks.mjs';

test('outliers: one huge order is flagged, the rest are not', () => {
  const v = [120, 135, 150, 160, 170, 180, 190, 210, 15000];
  const r = outliers(v);
  assert.equal(r.flagged.length, 1);
  assert.equal(r.flagged[0].value, 15000);
});

test('outliers edge: MAD of zero returns a note, not a crash', () => {
  const r = outliers([5, 5, 5, 5, 90]);
  assert.equal(r.flagged.length, 0);
  assert.match(r.note, /MAD is 0/);
});

test('outliers edge: log scale refuses a zero or negative value', () => {
  assert.throws(() => outliers([3, 0, 5], { log: true }), /log needs/);
});

test('bh: matches the worked ten-p-value run (3 rejected at 5%)', () => {
  const p = [0.001, 0.008, 0.012, 0.021, 0.034, 0.041, 0.049, 0.22,
    0.48, 0.71];
  const r = bh(p);
  assert.equal(r.rejected.filter(Boolean).length, 3);
  assert.ok(Math.abs(r.adjusted[0] - 0.01) < 1e-9);
});

test('bh edge: order of input does not change the adjusted values', () => {
  const a = bh([0.04, 0.001, 0.2]).adjusted;
  const b = bh([0.001, 0.2, 0.04]).adjusted;
  assert.ok(Math.abs(a[1] - b[0]) < 1e-9 && Math.abs(a[0] - b[2]) < 1e-9);
});

test('sample sizes: match the Python run; edge: rate near 1 refused', () => {
  assert.ok(Math.abs(nProp(0.03, 0.1) - 53208) <= 2);
  assert.ok(Math.abs(nMean(4, 0.1) - 25117) <= 2);
  assert.throws(() => nProp(0.95, 0.2), /reaches 1/);
  assert.equal(median([3, 1, 2, 10]), 2.5);
});
