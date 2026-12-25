import test from 'node:test';
import assert from 'node:assert/strict';
import { flagRows, counts } from './coordination-flags.mjs';

const orders = ['order 4412 charger arrived cracked casing'];

test('copied wording, new account, in surge: coordinated', () => {
  const out = flagRows({ surge: [0, 60], orders, rows: [
    { id: 'a', ageDays: 3, followers: 8, minute: 20, order: false,
      text: 'Order 4412 charger arrived cracked casing, scam' },
    { id: 'b', ageDays: 900, followers: 400, minute: 300, order: true,
      text: 'My charger arrived cracked, please help' },
  ] });
  assert.equal(out[0].class, 'coordinated');
  assert.ok(out[0].flags.includes('copied'));
  assert.equal(out[1].class, 'customer');
});

test('identical text counts, one flag alone is only other', () => {
  const out = flagRows({ surge: [0, 60], rows: [
    { id: 'x', ageDays: 500, followers: 900, minute: 30, order: false,
      text: 'Same words here' },
    { id: 'y', ageDays: 400, followers: 700, minute: 500, order: false,
      text: 'same words here' },
    { id: 'z', ageDays: 400, followers: 700, minute: 500, order: false,
      text: 'Saw a story about another shop' },
  ] });
  assert.deepEqual(out[0].flags, ['in-surge', 'identical']);
  assert.equal(out[0].class, 'coordinated');
  assert.equal(out[2].class, 'other');
  assert.deepEqual(counts(out), { customer: 0, coordinated: 1, other: 2 });
});
