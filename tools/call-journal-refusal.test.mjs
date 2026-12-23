// A refused call is not an answer: it is asked again (LEDGER 4lc).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { journaled } from './lib/call-journal.mjs';

test('a refused call is asked again after a restart', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'journal-'));
  let n = 0;
  const call = async () => (++n === 1 ? { ok: false, message: 'refused' }
    : { filed: true });
  assert.equal((await journaled(dir, 's', call)({ a: 1 })).ok, false);
  assert.deepEqual(await journaled(dir, 's', call)({ a: 1 }),
    { filed: true });
});
