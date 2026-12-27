// A talk held because its "stands" lifted nothing is never held for good:
// its row names how a person ends it, and each way named ends it.
import 'tsx';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { runHandOvers } from './lib/hand-over.mjs';
import { had, lifting, ruled } from './lib/had-testkit.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { unsettled } from './lib/talk-state.mjs';
import { directorSignOff } from './lib/visual-flow-records.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

function order() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lift-release-'));
  fs.writeFileSync(path.join(dir, 'copy.md'), 'The hero line.');
  const file = path.join(dir, 'order.json');
  const made = { artifact: 'website-copy', role: 'copywriter', round: 1,
    files: ['copy.md'] };
  fs.writeFileSync(file, JSON.stringify({ jobNumber: 'J-1', records: [
    { ...made, kind: 'make' },
    { artifact: 'website-design', role: 'graphic-designer', kind: 'make' },
    directorSignOff({}, { ...made, role: 'creative-director' },
      { version: 1, model: 'stand-in' })] }));
  return file;
}
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const rows = (f) => (read(f).approvals ?? []).filter((r) => r.kind === 'held');

const hard = async (q) => {
  if (lifting(q.task)) return { text: lifting(q.task, 'claim') };
  if (q.task.includes('Rule on it')) return { text: ruled('Use it.') };
  if (q.task.includes('"confirmed"')) return { text: had('I have it.') };
  if (q.task.includes('Answer the open')) return { text: 'For phones.' };
  return { text: JSON.stringify({ 'website-copy': { usable: false,
    words: 'The opening is heavy to look at.' } }) };
};
const run = (file) => runHandOvers(file, { 'job-number': 'J-1' },
  { ask: hard });

async function held() {
  const file = order();
  await run(file);
  assert.equal(rows(file).length, 1);
  return { file, id: read(file).talks[0].id };
}

/** Handed back to the maker: the unchanged piece stays held with one row
 * and never passes as standing. */
async function ended(file) {
  assert.equal(read(file).talks[0].stands, false);
  await run(file);
  assert.equal(rows(file).length, 1, 'held with one row');
  assert.equal(unsettled(read(file).talks[0]), true);
  assert.notEqual(read(file).talks[0].stands, true, 'it passed as standing');
}

test('the command the row names hands the finding back', async () => {
  const { file, id } = await held();
  assert.match(rows(file)[0].why, /node tools\/talk-reopen\.mjs/);
  execFileSync(process.execPath, ['--import', 'tsx', 'tools/talk-reopen.mjs',
    file, '--talk', id, '--words', 'Write it again.', '--by',
    'account-manager'], { cwd: ROOT });
  await ended(file);
});

test('the answer to the row hands the finding back', async () => {
  const { file, id } = await held();
  await releaseRow(file, 'J-1', { matter: id, words: 'Write it again.',
    by: 'account-manager' });
  await ended(file);
});
