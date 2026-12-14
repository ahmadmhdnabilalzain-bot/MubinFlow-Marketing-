import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run } from './scenario-stress.mjs';

const plan = { cash: 100000, clients: { a: 60000, b: 40000 },
  fixed: 70000, variablePct: 0.1, modelCost: 5000, floorMonths: 1 };

test('no change keeps cash flat to rising', () => {
  const r = run(plan, { name: 'base' });
  assert.equal(r.low, 100000);
  assert.equal(r.firstNegativeMonth, null);
  assert.equal(r.end, 100000 + 12 * (100000 - 70000 - 5000 - 10000));
});

test('losing the big client from month 3 empties cash by month 6', () => {
  const r = run(plan, { name: 'lose a', lose: ['a'], atMonth: 3 });
  assert.equal(r.firstNegativeMonth, 6);
  assert.equal(r.belowFloor, true);
});

test('edge: a collection delay creates a gap even with no loss', () => {
  const r = run(plan, { name: 'late', collectionDelayMonths: 2, atMonth: 2 });
  assert.equal(r.lowMonth, 3);
  assert.equal(run(plan, { name: 'x', lose: ['zz'] }).low, 100000);
});
