import test from 'node:test';
import assert from 'node:assert/strict';
import { gaps, cost, fanout } from './export-checks.mjs';

test('gaps: finds the one missing day across a month end', () => {
  const r = gaps(['events_20261030', 'events_20261101']);
  assert.deepEqual(r.missing, ['20261031']);
});

test('gaps edge: intraday is apart and a bad name throws', () => {
  const r = gaps(['events_20261101', 'events_intraday_20261102']);
  assert.deepEqual(r.intraday, ['20261102']);
  assert.deepEqual(r.missing, []);
  assert.throws(() => gaps(['events_x']), /not an export/);
});

test('cost: charges at least 10 MiB and flags the cap', () => {
  const r = cost(1024, 6, 5 * 1024 ** 2);
  assert.equal(r.billed, 10 * 1024 ** 2);
  assert.equal(r.overCap, true);
});

test('cost edge: refuses a missing rate', () => {
  assert.throws(() => cost(1e9, undefined), /bad input/);
});

test('fanout: repeated right key multiplies rows (the 150 to 250 case)', () => {
  const r = fanout(['k1', 'k2'], ['k1', 'k1', 'k2']);
  assert.deepEqual(r.repeated, ['k1']);
  assert.equal(r.rows, 3);
  assert.equal(r.multiplied, true);
});

test('fanout edge: unique keys do not multiply', () => {
  assert.equal(fanout(['a'], ['a']).multiplied, false);
});
