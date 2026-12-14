import assert from 'node:assert/strict';
import test from 'node:test';
import { replan } from './replan.mjs';

test('sunk effort is out of the rate', () => {
  const r = replan({ daysLeft: 6, items: [
    { name: 'x', value: 80, banked: 20, effort: 10, spent: 6 },
    { name: 'y', value: 30, effort: 3 },
  ] });
  assert.equal(r.rows[0].name, 'x');
  assert.equal(r.rows[0].rate, 15);
  assert.equal(r.rows[0].wrongRate, 8);
  assert.equal(r.rows[0].stopDays, 6);
  assert.equal(r.rows[1].fits, false);
  assert.equal(r.overrun, 1);
});

test('a closing window goes first; weekly cost on the miss', () => {
  const r = replan({ daysLeft: 4, items: [
    { name: 'a', value: 500, effort: 4, weekly: 90 },
    { name: 'w', value: 50, effort: 2, closes: 2 },
  ] });
  assert.equal(r.rows[0].name, 'w');
  assert.equal(r.rows[1].weeklyCost, 90);
  assert.equal(r.rows[0].windowMissed, false);
});
