// On a live run a held talk with no job is kept with a row in the folder of
// all jobs, never thrown away after paid asks.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const lib = new URL('./lib/talk-row.mjs', import.meta.url).href;
const SCRIPT = `
const { talkRow, rowClosed } = await import('${lib}');
const talk = { id: 'x/reply', channel: 'direction', turns: [],
  to: 'copywriter', asker: 'creative-director', state: 'open' };
talkRow(talk);
if (process.argv[1] === 'close') rowClosed(talk);
`;

test('a live homeless talk has a row in the folder of all jobs', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'homeless-'));
  const env = { ...process.env, MF_JOBS_ROOT: root };
  delete env.NODE_TEST_CONTEXT;
  const run = (step) => execFileSync(process.execPath,
    ['--input-type=module', '-e', SCRIPT, step], { env, stdio: 'pipe' });
  const file = path.join(root, 'held.json');
  const rows = () => JSON.parse(fs.readFileSync(file, 'utf8'));
  run('hold');
  assert.deepEqual(rows().map((r) => [r.order, r.matter]),
    [[null, 'x/reply']]);
  run('close');
  assert.deepEqual(rows(), []);
});
