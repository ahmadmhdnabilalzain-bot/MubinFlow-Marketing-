import assert from 'node:assert/strict';
import test from 'node:test';
import { overlap, reweight } from './window-overlap.mjs';

test('a leap February counts its 29th day', () => {
  const r = overlap({ start: '2028-02-20', end: '2028-03-02' },
    { start: '2027-02-20', end: '2027-03-02' });
  assert.deepEqual(r.rows[0], { month: 'Feb', thisYear: 10, lastYear: 9,
    change: 1 });
  assert.equal(r.rows[1].change, 0);
});

test('a window entirely in a new month is flagged for hand work', () => {
  const r = overlap({ start: '2027-01-25', end: '2027-02-05' },
    { start: '2026-03-01', end: '2026-03-12' });
  const w = reweight({ Jan: 0.1, Feb: 0.2 }, r.rows);
  assert.equal(w.Jan.factor, null);
  assert.equal(w.Feb.factor, null);
  assert.throws(() => overlap({ start: '2027-03-01', end: '2027-02-01' },
    { start: '2026-03-01', end: '2026-03-12' }));
});
