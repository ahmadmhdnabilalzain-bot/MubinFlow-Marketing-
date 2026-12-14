import { test } from 'node:test';
import assert from 'node:assert/strict';
import { triggerDate } from './trigger-date.mjs';

test('counts back over a weekend and gives float per wait', () => {
  // Thu 2027-03-18 deadline, 3 working days of work after the answer:
  // counting back gives Wed 17, Tue 16, Mon 15: the answer is due Mon 15.
  const r = triggerDate({ deadline: '2027-03-18', stepsLeft: 3,
    today: '2027-03-01', waits: { best: 5, likely: 8, worst: 12 } });
  assert.equal(r.trigger, '2027-03-15');
  assert.equal(r.float.best.float, 5);
  assert.equal(r.float.likely.float, 2);
  assert.equal(r.float.worst.float, -2);
});

test('edge: a day off is skipped, zero steps means the deadline', () => {
  const r = triggerDate({ deadline: '2027-03-18', stepsLeft: 2,
    today: '2027-03-15', daysOff: ['2027-03-17'], waits: { w: 1 } });
  assert.equal(r.trigger, '2027-03-15');
  assert.equal(triggerDate({ deadline: '2027-03-18', stepsLeft: 0,
    today: '2027-03-15', waits: {} }).trigger, '2027-03-18');
});
