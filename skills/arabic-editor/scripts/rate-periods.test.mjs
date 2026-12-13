import { test } from 'node:test';
import assert from 'node:assert/strict';
import { yearly } from './rate-periods.mjs';

test('0.4 per cent a month, reducing', () => {
  const r = yearly(0.4, 'month', 'reducing');
  assert.equal(r.simple, 4.8);
  assert.equal(r.compounded, 4.91);
  assert.equal(r.balance, 'reducing');
});

test('edge: yearly rate unchanged; no balance asks; bad input', () => {
  const r = yearly(3.5, 'year');
  assert.equal(r.simple, 3.5);
  assert.equal(r.compounded, 3.5);
  assert.match(r.balance, /ask the client/);
  assert.throws(() => yearly(1, 'decade'));
  assert.throws(() => yearly(-1, 'year'));
});
