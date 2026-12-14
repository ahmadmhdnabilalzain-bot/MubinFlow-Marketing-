import { test } from 'node:test';
import assert from 'node:assert/strict';
import { restoreCheck } from './restore-check.mjs';

const base = { now: '2026-12-14T08:00:00Z', rpoHours: 24, rtoMinutes: 120 };

test('fresh backup and recent fast restore passes', () => {
  const r = restoreCheck({ ...base,
    backups: [{ at: '2026-12-14T02:00:00Z', ok: true }],
    drills: [{ at: '2026-11-20T10:00:00Z', ok: true, minutes: 95 }] });
  assert.equal(r.ok, true);
});

test('stale backup, old drill and slow restore are all flagged', () => {
  const r = restoreCheck({ ...base,
    backups: [{ at: '2026-12-12T02:00:00Z', ok: true },
      { at: '2026-12-14T02:00:00Z', ok: false }],
    drills: [{ at: '2026-07-01T10:00:00Z', ok: true, minutes: 200 }] });
  assert.equal(r.findings.length, 3);
  assert.match(r.findings[0], /54\.0 h old/);
  assert.match(r.findings[1], /165 days/);
  assert.match(r.findings[2], /200 min/);
});

test('edge: empty logs give two findings, failed drills do not count', () => {
  const r = restoreCheck({ ...base, backups: [],
    drills: [{ at: '2026-12-13T10:00:00Z', ok: false, minutes: 10 }] });
  assert.deepEqual(r.findings, ['no successful backup on record',
    'no passing restore test on record']);
});
