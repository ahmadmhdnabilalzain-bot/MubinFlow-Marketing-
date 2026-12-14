import assert from 'node:assert/strict';
import test from 'node:test';
import { sensitivity } from './sensitivity.mjs';

test('a cost input is pessimistic at its higher end', () => {
  const r = sensitivity({ formula: 'a - c', inputs: {
    a: { base: 10, low: 8, high: 12 },
    c: { base: 4, low: 3, high: 8, cost: true } } });
  assert.equal(r.cases.pessimistic, 0);
  assert.equal(r.cases.optimistic, 9);
  assert.equal(r.swings[0].name, 'c');
});

test('threshold at the edge counts as surviving', () => {
  const r = sensitivity({ formula: 'a * 2', threshold: 20, inputs: {
    a: { base: 10, low: 10, high: 12 } } });
  assert.deepEqual(r.survives, ['pessimistic', 'base', 'optimistic']);
  assert.equal(r.swings[0].flips, false);
});
