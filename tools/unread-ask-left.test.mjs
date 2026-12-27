// An asking this process left on file without ending it (its own write
// failed) is not waited for: it ended without an answer.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { askRead } from './lib/unread-ask.mjs';

test('a left asking of this process is asked again, not waited for',
  { timeout: 5000 }, async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'left-'));
    fs.mkdirSync(path.join(root, 'people'));
    fs.writeFileSync(path.join(root, 'people', 'unread.json'),
      JSON.stringify({ m: { asks: 0,
        pending: { pid: process.pid, token: 'gone' } } }));
    const got = await askRead({ root, order: 'J-1', matter: 'm',
      seat: 'quality-reviewer', ask: async () => 'yes',
      read: (a) => ({ kind: 'passed', words: a }) });
    assert.equal(got.words, 'yes');
  });
