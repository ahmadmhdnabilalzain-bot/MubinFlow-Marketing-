// A gap the research seat already judged is not judged again.
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fillGaps } from './lib/action-gaps.mjs';

test('the same gap on the same task is judged once', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gap-'));
  let asked = 0;
  const run = () => fillGaps(
    [{ action: 'voice-over', is: 'a voice over', why: 'no guide' }],
    { task: 'a short line', dir, read: async () => null,
      ask: async () => {
        asked += 1;
        return 'YES';
      } });
  await run();
  await run();
  assert.equal(asked, 1, `the research seat was asked ${asked} times`);
  await fillGaps([{ action: 'voice-over', is: 'a sung line', why: 'none' }],
    { task: 'a short line', dir, read: async () => null, ask: async () => {
      asked += 1;
      return 'NO';
    } }).catch(() => {});
  assert.ok(asked > 1, 'another gap was never judged');
});
