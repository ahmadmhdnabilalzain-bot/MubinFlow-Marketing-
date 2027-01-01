// A study report taken up after the manager's ruling is written under
// that ruling, and asks for no verdict it would not heed.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { studyReport } from './lib/study-talk.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

const RULED = 'Report from the sheets as they are.';

test('taken up after a ruling, the report is told the ruling', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'study-ruled-'));
  let lost = true;
  const tasks = [];
  const claude = async ({ task, role }) => {
    if (role) {
      if (task.startsWith('Two of our agents')) {
        return { text: ruled(RULED) };
      }
      if (lost) { lost = false; throw new Error('the run stopped'); }
      return { text: had('I have it.') };
    }
    tasks.push(task);
    return { text: task.includes('SHEETS:')
      ? 'Draft.\nSHEETS: {"settled":false,"words":"What is the hook?"}'
      : 'The report under the ruling.' };
  };
  const run = () => studyReport({ dir, stills: [], claude,
    sheets: async () => [{ title: 'Reel 1', text: 'watch' }],
    task: () => 'write the report' });
  // the lost call is on file: the report waits on the talk's clock
  await assert.rejects(run(), { name: 'TalkHeld' });
  assert.equal(lost, false, 'the run was not stopped');
  t.mock.timers.tick(11 * 60_000);
  tasks.length = 0;
  const got = await run();
  assert.equal(tasks.length, 1);
  assert.ok(tasks[0].includes(RULED), 'the report was not told the ruling');
  assert.ok(!tasks[0].includes('SHEETS:'), 'a verdict no one heeds');
  assert.ok(got.text.startsWith('The report under the ruling.'));
  assert.ok(got.text.includes(`## Ruling on the sheets\n${RULED}`));
});
