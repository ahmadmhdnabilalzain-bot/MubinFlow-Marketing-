// LEDGER 5dp: a ruling on the tools road shows the order's amendments
// (the client's later words, kept only on order.json) beside the words.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { chatFirst, ruledTask, withOrderWords }
  from './lib/ruling-case.mjs';
import { asRuling } from './lib/ruling-model.mjs';

const JOB = 'C-0001-J001';

test('the amendments stand beside the words of the order', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'amend-'));
  const dir = path.join(root, 'clients', 'C-0001', 'jobs', `${JOB}-site`);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'order.json'), JSON.stringify({
    amendments: [{ at: '2026-12-09T09:00:00.000Z', said: 'NO GOLD NOW',
      changes: [{ kind: 'brand', action: 'change', name: 'colour' }] }] }));
  const got = await withOrderWords({ client: 'c1', order: 'o1' },
    async () => ({ brief: 'B', words: ['CHAT WORDS'] }),
    () => asRuling(() => chatFirst(async () =>
      ruledTask('q', { job: JOB, root }))));
  assert.match(got, /CHAT WORDS/);
  assert.match(got, /later changes on this order[\s\S]*NO GOLD NOW/);
});
