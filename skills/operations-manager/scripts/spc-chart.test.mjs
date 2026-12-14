import { test } from 'node:test';
import assert from 'node:assert/strict';
import { limits, check, cpk } from './spc-chart.mjs';

const base = [10, 12, 11, 13, 10, 12, 11, 12, 10, 11];

test('limits use 2.66 times the average moving range', () => {
  const l = limits(base);
  assert.equal(l.centre, 11.2);
  assert.ok(Math.abs(l.mrBar - 15 / 9) < 1e-9);
  assert.ok(Math.abs(l.ucl - (11.2 + 2.66 * 15 / 9)) < 1e-9);
});

test('a spike and an eight-point run are both flagged', () => {
  const r = check({ baseline: base,
    values: [11, 20, 12, 12, 12, 12, 12, 12, 12, 12] });
  assert.deepEqual(r.signals.map((s) => s.rule),
    ['beyond limit', 'eight on one side']);
  assert.equal(r.signals[1].i, 8);
});

test('edge: short baseline throws; flat data gives Cpk Inf', () => {
  assert.throws(() => limits([1, 2, 3]), /at least 8/);
  assert.equal(cpk([5, 5, 5, 5], 9), Infinity);
});
