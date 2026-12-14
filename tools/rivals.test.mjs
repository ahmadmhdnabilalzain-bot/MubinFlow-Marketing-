import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRivals } from './lib/rivals.mjs';

const NOW = Date.parse('2026-12-14');
const five = ['a', 'b', 'c', 'd', 'e'].map((h) => ({
  handle: `@${h}`, reason: 'steady reach' }));
const read = (o = {}) => ({ category: 'cafes', accounts: five,
  readOn: '2026-12-01', signedBy: 'marketing-strategist', ...o });
const file = (...cats) => ({ market: 'Dubai', staleAfterDays: 45,
  signedBy: 'marketing-strategist', categories: cats });
const has = (f, needle) => assert.ok(
  checkRivals(f, NOW).some((p) => p.includes(needle)), needle);

test('a fresh signed category of five passes', () => {
  assert.deepEqual(checkRivals(file(read()), NOW), []);
});

test('a pending category with no accounts passes', () => {
  const p = { category: 'cafes', accounts: [], pending: 'On first use.',
    readOn: null, signedBy: null };
  assert.deepEqual(checkRivals(file(p), NOW), []);
});

test('an entry read 46 days ago is stale', () => {
  has(file(read({ readOn: '2026-10-29' })), 'stale');
});

test('an entry read 45 days ago is still fresh', () => {
  assert.deepEqual(checkRivals(file(read({ readOn: '2026-10-30' })), NOW),
    []);
});

test('four accounts fail', () => {
  has(file(read({ accounts: five.slice(1) })), 'needs 5 accounts');
});

test('a pending entry that holds accounts fails', () => {
  has(file(read({ pending: 'x' })), 'pending but holds accounts');
});

test('an unsigned or future entry fails', () => {
  has(file(read({ signedBy: null })), 'signedBy must be');
  has(file(read({ readOn: '2027-01-01' })), 'in the future');
});

test('a repeated category and a bad handle fail', () => {
  has(file(read(), read()), 'listed twice');
  has(file(read({ accounts: [{ handle: 'x', reason: 'r' }] })),
    'is not an @handle');
});

test('the market must be Dubai', () => {
  has({ ...file(read()), market: 'Abu Dhabi' }, 'market is Dubai');
});
