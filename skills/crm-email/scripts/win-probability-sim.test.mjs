import test from 'node:test';
import assert from 'node:assert/strict';
import { winProbability, falseCallRate } from './win-probability-sim.mjs';

test('a clear difference gives a high win probability', () => {
  const w = winProbability(20, 1000, 60, 1000);
  assert.ok(w > 0.99, `got ${w}`);
});

test('a no-difference test is still called at 90 per cent about 1 in 5', () => {
  const rate = falseCallRate(0.02, 500, 150, 11);
  assert.ok(rate > 0.1 && rate < 0.32, `got ${rate}`);
});

test('edge: equal results with zero clicks sit near 50 per cent', () => {
  const w = winProbability(0, 300, 0, 300);
  assert.ok(w > 0.4 && w < 0.6, `got ${w}`);
});
