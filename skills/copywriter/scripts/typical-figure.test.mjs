import test from 'node:test';
import assert from 'node:assert/strict';
import { byBasis, figures, median, p90 } from './typical-figure.mjs';

const row = (hours, delivered = true, disrupted = false) =>
  ({ hours, delivered, disrupted });

test('delivered-only base hides the late and failed orders', () => {
  const rows = [row(24), row(24), row(30), row(26), row(90, false),
    row(120, false)];
  const b = byBasis(rows);
  assert.equal(b.placed.n, 6);
  assert.equal(b.delivered.n, 4);
  assert.ok(b.placed.median > b.delivered.median);
  assert.equal(b.delivered.median, 25);
});

test('disrupted spell is a separate base, not silently dropped', () => {
  const rows = [row(24), row(25), row(26), row(70, true, true),
    row(80, true, true)];
  const b = byBasis(rows);
  assert.equal(b.placed.n, 5);
  assert.equal(b.placedOutsideDisruption.n, 3);
  assert.equal(b.placedOutsideDisruption.median, 25);
  assert.equal(b.placed.median, 26);
});

test('edge cases: empty, single, even count, percentile', () => {
  assert.deepEqual(figures([]), { n: 0 });
  assert.equal(median([5]), 5);
  assert.equal(median([1, 3]), 2);
  assert.equal(p90([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), 9);
  assert.equal(figures([4, 4, 4]).shareOver, 0);
});
