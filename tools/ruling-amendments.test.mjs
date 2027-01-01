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
    amendments: [{ date: '2026-12-09', by: 'Client', said: 'NO GOLD NOW',
      changes: [{ kind: 'brand', action: 'change', name: 'colour' }] }] }));
  const got = await withOrderWords({ client: 'c1', order: 'o1' },
    async () => ({ brief: 'B', words: ['CHAT WORDS'],
      merged: (later) => ['CHAT WORDS',
        ...later.map((a) => `${a.at} ${a.text} [${a.state}]`)] }),
    () => asRuling(() => chatFirst(async () =>
      ruledTask('q', { job: JOB, root }))));
  assert.match(got, /CHAT WORDS/);
  // one list with the words, no block of its own after it
  assert.match(got, /CHAT WORDS\n2026-12-09 NO GOLD NOW [^\n]*\[done\]/);
  assert.doesNotMatch(got, /later changes on this order/);
});
