import test from 'node:test';
import assert from 'node:assert/strict';
import { npsScore } from './nps-score.mjs';

test('promoters minus detractors as a percentage', () => {
  const r = npsScore([10, 9, 8, 6, 3]);
  assert.deepEqual([r.promoters, r.passives, r.detractors], [2, 1, 2]);
  assert.equal(r.score, 0);
  assert.equal(r.small, true);
});

test('edge: out-of-range and non-integer answers are rejected', () => {
  const r = npsScore([11, -1, 7.5, NaN, 9, 9]);
  assert.equal(r.n, 2);
  assert.equal(r.rejected, 4);
  assert.equal(r.score, 100);
});

test('edge: no valid answers gives no score', () => {
  assert.equal(npsScore([]).score, null);
});
