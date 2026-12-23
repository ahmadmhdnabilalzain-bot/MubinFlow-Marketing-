// The ledger's day is the day in Dubai: a charge made after midnight
// there belongs to the new day, whatever the day is in UTC.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { dubaiDay, recordSpend } from './lib/spend.mjs';
import { summarise } from './lib/spend-report.mjs';
import { compare } from './lib/spend-fal.mjs';

const LATE = '2026-12-24T01:30:00+04:00'; // 23 December, 21:30 UTC
const line = { at: LATE, callId: 'c1', job: 'INT-test', step: 's',
  role: 'r', provider: 'fal', model: 'm', outcome: 'ok', units: {},
  costUsd: 0.5 };

test('a line is filed and reported under its Dubai day', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'spend-day-'));
  recordSpend(line, {}, { MF_SPEND_ROOT: root, MF_BRANCH: 'b' });
  assert.deepEqual(fs.readdirSync(root), ['2026-12-24.jsonl']);
  assert.equal(dubaiDay('2026-12-23T20:00:00Z'), '2026-12-24');
  assert.equal(dubaiDay('2026-12-23T19:59:59Z'), '2026-12-23');
  const t = summarise([line], { from: '2026-12-24', to: '2026-12-24' });
  assert.deepEqual(Object.keys(t.day), ['2026-12-24']);
});

test('fal bills by the UTC day, so it is matched on that day', () => {
  const out = compare([{ bucket: '2026-12-23T00:00:00Z', results: [
    { endpoint_id: 'm', cost_total: 0.5 }] }], [line]);
  assert.match(out, /2026-12-23 m .* ok$/);
});
