// The business read's sign time is found in any part of the journal.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readSignedAt } from './lib/read-brief.mjs';

const line = (at) => `${JSON.stringify({ ops: [{ op: 'create', args: [
  'job-history', { kind: 'sign-off', step: 'business-read', at }] }] })}\n`;

test('the latest sign-off is read across the parts', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'brief-parts-'));
  const store = path.join(root, 'order.json.store', 'store');
  fs.mkdirSync(store, { recursive: true });
  fs.writeFileSync(path.join(store, 'demo.jsonl'),
    line('2026-12-01T08:00:00Z'));
  fs.writeFileSync(path.join(store, 'demo.0002.jsonl'),
    line('2026-12-03T08:00:00Z'));
  fs.writeFileSync(path.join(store, 'demo-two.jsonl'),
    line('2026-12-09T08:00:00Z'));
  assert.equal(readSignedAt({ client: 'demo' },
    path.join(root, 'order.json')), Date.parse('2026-12-03T08:00:00Z'));
  fs.rmSync(root, { recursive: true, force: true });
});
