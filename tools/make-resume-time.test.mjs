// A make that resumes an accepted draft has no new run: its record is
// still timed (LEDGER 4lc).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runTime } from './lib/make-concept-run.mjs';

test('with no run the time is now', () => {
  const at = Date.parse(runTime([], 0));
  assert.ok(Math.abs(at - Date.now()) < 5000);
});

test('a run keeps its own times', () => {
  const runs = [{ run: { startedAt: '2026-12-21T10:00:00.000Z',
    endedAt: '2026-12-21T10:01:00.000Z' } }];
  assert.equal(runTime(runs, 0), '2026-12-21T14:00:00.000+04:00');
  assert.equal(runTime(runs, -1), '2026-12-21T14:01:00.000+04:00');
});
