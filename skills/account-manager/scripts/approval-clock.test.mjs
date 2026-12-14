import test from 'node:test';
import assert from 'node:assert/strict';
import { clock, run } from './approval-clock.mjs';

test('a late draft and missing approval are listed', () => {
  const r = clock({ start: '14:00', now: '15:20', acknowledged: '14:10',
    draft: '14:50' });
  assert.equal(r.elapsed, 80);
  assert.equal(r.overdue.length, 2);
  assert.match(r.overdue[0], /draft: done, 5 min late/);
  assert.match(r.overdue[1], /approved: not done, 20 min late/);
});

test('everything in time is on time', () => {
  const r = run(['--start', '09:00', '--now', '09:40',
    '--acknowledged', '09:05', '--draft', '09:30']);
  assert.deepEqual(r.overdue, []);
});

test('edges: bad time and time before start refused', () => {
  assert.throws(() => clock({ start: '25:00', now: '10:00' }));
  assert.throws(() => clock({ start: '10:00', now: '09:00' }));
  assert.throws(() => clock({ start: '10:00', now: '11:00',
    draft: '09:00' }));
});
