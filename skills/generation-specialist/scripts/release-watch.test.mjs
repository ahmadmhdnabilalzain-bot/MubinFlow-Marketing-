import test from 'node:test';
import assert from 'node:assert/strict';
import { ageDays, classify, verifiedDates } from './release-watch.mjs';

test('a model ending on 15 December is ended on the day, soon before', () => {
  const r = { id: 'lyria-realtime-exp', readOn: '2026-12-14',
    endsOn: '2026-12-15' };
  assert.equal(classify(r, '2026-12-14'), 'ends-soon');
  assert.equal(classify(r, '2026-12-15'), 'ended');
  assert.equal(classify(r, '2026-12-20'), 'ended');
});

test('edge: a row read 31 days ago is stale, 30 days ago is ok', () => {
  const r = { id: 'prices', readOn: '2026-11-14' };
  assert.equal(classify(r, '2026-12-14'), 'ok');
  assert.equal(classify(r, '2026-12-15'), 'stale');
  assert.equal(classify({ id: 'x', readOn: '2026-12-14',
    endsOn: '2027-03-01' }, '2026-12-14'), 'ok');
});

test('age across a year end and a leap day counts calendar days', () => {
  assert.equal(ageDays('2026-12-14', '2027-01-31'), 48);
  assert.equal(ageDays('2028-02-28', '2028-03-01'), 2);
});

test('edge: a bad date is refused; Verified lines are read, others not', () => {
  assert.throws(() => ageDays('14/12/2026', '2026-12-14'), RangeError);
  assert.throws(() => ageDays('2026-13-40', '2026-12-14'), RangeError);
  const t = 'x\nVerified: 2026-12-11\nVerified 2026-01-01\n' +
    'Verified: 2026-12-14';
  assert.deepEqual(verifiedDates(t), ['2026-12-11', '2026-12-14']);
});
