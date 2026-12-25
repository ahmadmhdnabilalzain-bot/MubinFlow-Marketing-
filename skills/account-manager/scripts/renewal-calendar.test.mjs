import test from 'node:test';
import assert from 'node:assert/strict';
import { STEPS, renewalCalendar } from './renewal-calendar.mjs';

test('steps count back from the end date, weekends move earlier', () => {
  const r = renewalCalendar('2027-06-30', { notice: 60 });
  assert.equal(r.deadline, '2027-05-01');
  const t120 = r.steps.find((s) => s.days === 120);
  // 2027-06-30 minus 120 days is Wed 2027-03-02: a working day
  assert.equal(t120.date, '2027-03-02');
  const t60 = r.steps.find((s) => s.days === 60);
  // 2027-05-01 is a Saturday: moves back to Fri 2027-04-30
  assert.equal(t60.date, '2027-04-30');
});

test('edge: a blackout moves a step earlier and a late step warns', () => {
  const r = renewalCalendar('2027-06-30', {
    notice: 120, blackouts: [['2027-03-01', '2027-03-03']] });
  const t120 = r.steps.find((s) => s.days === 120);
  assert.equal(t120.date, '2027-02-26');
  assert.ok(r.late.length >= 4);
});

test('edge: a bad date throws', () => {
  assert.throws(() => renewalCalendar('not-a-date'));
});

test('every renewal step is written: no call or meeting (4qp)', () => {
  for (const [, step] of STEPS) {
    assert.doesNotMatch(step, /call|phone|meeting/i);
  }
});
