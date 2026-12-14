import test from 'node:test';
import assert from 'node:assert/strict';
import { capacity, run } from './capacity-check.mjs';

test('40 h with 20 per cent buffer into 60 h with 10 booked', () => {
  const r = capacity({ need: 40, avail: 60, booked: 10 });
  assert.equal(r.padded, 48);
  assert.equal(r.loadAfter, 96.7);
  assert.equal(r.verdict, 'promise with a condition');
});

test('a short window is refused and the client delay is noted', () => {
  const r = run(['--need', '30', '--avail', '40', '--booked', '20',
    '--clientDays', '2']);
  assert.equal(r.verdict, 'refuse or cut scope');
  assert.ok(r.notes.some((n) => n.includes('2 days late')));
});

test('edges: booked above available and zero available refused', () => {
  assert.throws(() => capacity({ need: 1, avail: 10, booked: 11 }));
  assert.throws(() => capacity({ need: 1, avail: 0, booked: 0 }));
});
