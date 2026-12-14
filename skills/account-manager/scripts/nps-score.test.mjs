import test from 'node:test';
import assert from 'node:assert/strict';
import { npsScore, marginOfError } from './nps-score.mjs';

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

test('margin of error: 50 answers, 30 promoters, 10 detractors', () => {
  // p 0.6, d 0.2: variance 0.8 - 0.16 = 0.64; se = sqrt(0.64/50)
  // = 0.1131; 1.96 x 0.1131 = 0.2217 -> 22 points
  assert.equal(marginOfError(30, 10, 50), 22);
});

test('edge: five answers swing wider than the score itself', () => {
  const r = npsScore([10, 10, 9, 9, 3]);
  assert.equal(r.score, 60);
  assert.ok(r.margin > r.score);
});

test('edge: no answers gives no margin', () => {
  assert.equal(marginOfError(0, 0, 0), null);
});
