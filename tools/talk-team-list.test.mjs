// A talk no road placed is filed on the list of all jobs: every order's
// tools see that row and can release it, and no order's run waits for it.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { openRows } from './lib/held-rows.mjs';
import { held } from './lib/talk-ruling.mjs';
import { readKept } from './lib/talks.mjs';
import { withOutcome } from './lib/run-outcome.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'team-list-'));
process.env.MF_JOBS_ROOT = root;
const list = () => JSON.parse(fs.readFileSync(path.join(root, 'held.json'),
  'utf8'));
const order = (job) => {
  const file = path.join(root, job, 'order.json');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ jobNumber: job }));
  return file;
};

// as a live run files it: in a test such a talk is refused instead
const FILE = `import './tools/lib/ts-load.mjs';
const { talkRow } = await import('./tools/lib/talk-row.mjs');
talkRow({ id: 'x/1', channel: 'pair-judge', asker: 'copywriter',
  to: 'creative-director', state: 'open', turns: [{ kind: 'ask',
    by: 'copywriter', text: 'Is it usable?' }] });`;
const run = (script, ...args) => {
  const { NODE_TEST_CONTEXT: _live, ...env } = process.env;
  execFileSync(process.execPath, ['--import', 'tsx', '--input-type=module',
    '-e', script, ...args], { env });
};
const fileIt = () => run(FILE);
// a road with no job that still says which file holds its talks
const FILE_AT = `import './tools/lib/ts-load.mjs';
const { readKept } = await import('./tools/lib/talks.mjs');
const { atHome } = await import('./tools/lib/talk-home.mjs');
const { talkRow } = await import('./tools/lib/talk-row.mjs');
const [file] = process.argv.slice(1);
const { talks } = readKept(file, {});
atHome(talks, { nowhere: true, file });
const { fromList } = await import('./tools/lib/talk-home.mjs');
fromList(talks, talks[0]);
talkRow(talks[0]);`;
/** A talk held by silence. */
const quiet = () => ({ id: 'q/1', state: 'open', channel: 'pair-judge',
  asker: 'copywriter', to: 'creative-director', turns: [{ kind: 'ask',
    by: 'copywriter', text: 'Is it usable?', at: '2026-01-01T00:00:00Z' },
  ...[1, 2, 3].map((n) => ({ kind: 'event', by: 'creative-director',
    text: 'creative-director gave no confirmation.', refusal: true,
    silent: true, at: `2026-01-01T0${n}:00:00Z` }))] });

test('any order sees the row, is not held by it, and releases it',
  async () => {
    fileIt();
    assert.deepEqual(list().map((r) => r.matter), ['x/1']);
    const [one, two] = [order('J1'), order('J2')];
    for (const [file, job] of [[one, 'J1'], [two, 'J2']]) {
      assert.deepEqual(openRows(file, job).map((r) => [r.matter, r.order]),
        [['x/1', null]]);
      const got = await withOutcome(file, async () => ({ ok: true }), job);
      assert.deepEqual(got, { ok: true });
    }
    await releaseRow(one, 'J1', { matter: 'x/1', words: 'Answered.',
      by: 'account-manager' });
    assert.deepEqual(list(), []);
    assert.deepEqual(openRows(two, 'J2'), []);
  });

test('releasing a row of the list opens the talk on its file', async () => {
  const file = path.join(root, 'pair.json');
  fs.writeFileSync(file, JSON.stringify({ talks: [quiet()] }));
  run(FILE_AT, file);
  const [row] = list();
  assert.equal(row.talkFile, file);
  assert.ok(held(readKept(file, {}).talks[0]), 'held before the release');
  await releaseRow(order('J3'), 'J3', { matter: row.matter,
    words: 'Ask again.', by: 'account-manager' });
  assert.ok(!held(readKept(file, {}).talks[0]), 'the talk is still held');
  assert.deepEqual(list(), []);
});

test('the command the row prints opens the talk and takes the row away',
  () => {
    const file = path.join(root, 'pair-2.json');
    fs.writeFileSync(file, JSON.stringify({ talks: [quiet()] }));
    run(FILE_AT, file);
    const [, matter] = /node tools\/team-release\.mjs "([^"]+)" --words/
      .exec(list()[0].why);
    execFileSync(process.execPath, ['tools/team-release.mjs', matter,
      '--words', 'Ask again.', '--by', 'account-manager'],
    { env: process.env });
    assert.ok(!held(readKept(file, {}).talks[0]), 'the talk is still held');
    assert.deepEqual(list(), []);
  });
