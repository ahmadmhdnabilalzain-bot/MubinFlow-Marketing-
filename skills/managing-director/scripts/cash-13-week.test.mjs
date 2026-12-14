import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cash13, weekOfDue } from './cash-13-week.mjs';

test('cash13 finds the lowest week and the first floor breach', () => {
  const weeks = [{ in: 0, out: 60 }, { in: 20, out: 10 }, { in: 0, out: 40 }];
  const r = cash13({ opening: 100, weeks, floor: 30 });
  assert.equal(r.rows[0].close, 40);
  assert.equal(r.rows[2].close, 10);
  assert.equal(r.breachWeek, 3);
  assert.equal(r.min, 10);
  assert.equal(r.gap, 20);
});

test('edge: no weeks given gives 13 flat weeks and no breach', () => {
  const r = cash13({ opening: 50, weeks: [], floor: 50 });
  assert.equal(r.rows.length, 13);
  assert.equal(r.breachWeek, null);
  assert.equal(r.min, 50);
});

test('weekOfDue maps dates to weeks and rejects week 14', () => {
  assert.equal(weekOfDue('2027-01-04', '2027-01-04'), 1);
  assert.equal(weekOfDue('2027-01-04', '2027-01-11'), 2);
  assert.equal(weekOfDue('2027-01-04', '2027-04-30'), null);
  assert.equal(weekOfDue('2027-01-04', '2026-12-01'), 1);
});
