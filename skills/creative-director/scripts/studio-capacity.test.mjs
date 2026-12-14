import test from 'node:test';
import assert from 'node:assert/strict';
import { studioCapacity } from './studio-capacity.mjs';

test('three people, 20 per cent overhead, is tight at 89 per cent', () => {
  const r = studioCapacity({
    people: [{ hours: 40 }, { hours: 40 }, { hours: 40, away: 8 }],
    jobs: [{ hours: 30 }, { hours: 30 }, { hours: 20 }],
  });
  assert.equal(r.capacity, 89.6);
  assert.equal(r.utilisation, 0.89);
  assert.equal(r.status, 'tight');
  assert.equal(r.leadTimeWeeks, 0.89);
});

test('edge: everyone away means no capacity, not a divide error', () => {
  const r = studioCapacity({ people: [{ hours: 40, away: 40 }],
    jobs: [{ hours: 10 }] });
  assert.equal(r.status, 'no-capacity');
  assert.equal(r.utilisation, null);
});

test('over 100 per cent is overbooked', () => {
  const r = studioCapacity({ people: [{ hours: 40 }],
    jobs: [{ hours: 50 }] });
  assert.equal(r.status, 'overbooked');
});
