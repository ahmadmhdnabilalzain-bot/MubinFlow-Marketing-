// Reel sheets made again on the analyst's no are the ones read next: where
// that reading is not answered, the next run reads the same new sheets, and
// no reel is watched a further time.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { studyReport } from './lib/study-talk.mjs';
import { had } from './lib/had-testkit.mjs';

const report = (settled, words) => ({ text: `The report.\nSHEETS: ${
  JSON.stringify({ settled, words })}` });

test('sheets made again wait on their talk for the reading', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'study-mend-'));
  const watched = [];
  let reads = 0;
  const claude = async ({ role }) => {
    if (role) return { text: had('I have it.') };
    reads += 1;
    if (reads === 1) return report(false, 'What is the hook?');
    if (reads === 2) return { text: '' };
    return report(true, 'I report from these.');
  };
  const got = [];
  const run = () => studyReport({ dir, stills: [], claude,
    sheets: async (why) => {
      watched.push(why);
      return [{ title: 'Reel 1', text: why ? 'with the hook' : 'first' }];
    },
    task: (parts) => { got.push(parts[0].text); return 'SHEETS:'; } });
  await run().catch(() => {});
  assert.equal(reads, 2, 'the new sheets were handed to be read');
  t.mock.timers.tick(10 * 60_000);
  got.length = 0;
  await run();
  assert.equal(watched.filter(Boolean).length, 1, 'watched again once only');
  assert.deepEqual([...new Set(got)], ['with the hook'],
    'the new sheets are what is read');
});
