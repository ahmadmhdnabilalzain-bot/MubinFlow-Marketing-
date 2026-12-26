// A talk no road placed is filed on the list of all jobs: every order's
// tools see that row and can release it, and no order's run waits for it.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { openRows } from './lib/held-rows.mjs';
import { held } from './lib/talk-ruling.mjs';
import { readKept } from './lib/talks.mjs';
import { withOutcome } from './lib/run-outcome.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { dropEnded } from './lib/team-rows.mjs';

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
// a list no road ever filed: the row's write gives the talk a file
const UNFILED = `import './tools/lib/ts-load.mjs';
const { talkRow } = await import('./tools/lib/talk-row.mjs');
talkRow(JSON.parse(process.argv[1]));`;
const run = (script, ...args) => {
  const { NODE_TEST_CONTEXT: _live, ...env } = process.env;
  execFileSync(process.execPath, ['--import', 'tsx', '--input-type=module',
    '-e', script, ...args], { env });
};
const fileIt = () => run(UNFILED,
  JSON.stringify({ ...quiet(), id: 'x/1' }));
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

/** The row's own command, its answer filled in, as a person pastes it into
 * a new login shell somewhere else, with nothing set. */
const paste = (why) => {
  const line = why.slice(why.indexOf('To release it: ') + 15)
    .replace("'<answer>'", "'Ask again.'");
  return spawnSync('bash', ['-lc', line], { cwd: os.tmpdir(),
    encoding: 'utf8', env: { HOME: os.homedir(), PATH: '/usr/bin:/bin' } });
};
const heldIn = (file) => held(readKept(file, {}).talks[0]);
const ID = 'q $(touch x) \'y/1';

test('the pasted command opens the talk and takes the row away', () => {
  for (const [name, id] of [['pair-2', 'q/1'], ['pair-3', ID]]) {
    const file = path.join(root, `${name}.json`);
    fs.writeFileSync(file, JSON.stringify({ talks: [{ ...quiet(), id }] }));
    run(FILE_AT, file);
    const got = paste(list()[0].why);
    assert.equal(got.status, 0, got.stderr);
    assert.ok(!heldIn(file), 'the talk is still held');
    assert.deepEqual(list(), []);
  }
  for (const dir of ['.', os.tmpdir()]) {
    assert.ok(!fs.existsSync(path.join(dir, 'x')), 'the id ran as code');
  }
});


test('a talk whose road named no file has one, and is opened', () => {
  run(UNFILED, JSON.stringify(quiet()));
  const [row] = list();
  assert.ok(heldIn(row.talkFile), 'the row carries the talk on a file');
  const got = paste(row.why);
  assert.equal(got.status, 0, got.stderr);
  assert.ok(!heldIn(row.talkFile));
  assert.deepEqual(list(), []);
});

test('a release that opens nothing keeps the row and says so', async () => {
  run(UNFILED, JSON.stringify(quiet()));
  const [row] = list();
  fs.rmSync(row.talkFile);
  const got = paste(row.why);
  assert.equal(got.status, 1);
  assert.match(got.stderr, /nothing was opened.*the row stays/s);
  assert.equal(list().length, 1);
  // and from an order's release too
  await releaseRow(order('J4'), 'J4', { matter: row.matter,
    words: 'Again.', by: 'account-manager' });
  assert.equal(list().length, 1);
  fs.rmSync(path.join(root, 'held.json'));
});

/** A ruled talk that waits for the work: not held, nothing to open. */
const ruled = () => ({ id: 'r/1', state: 'confirmed', stands: false,
  channel: 'pair-judge', asker: 'copywriter', to: 'creative-director',
  ruler: 'managing-director', turns: [{ kind: 'ask', by: 'copywriter',
    text: 'Is it usable?', at: '2026-01-01T00:00:00Z' },
  { kind: 'ruling', by: 'managing-director', text: 'Cut it.',
    at: '2026-01-01T01:00:00Z' }] });

test('a ruled talk stays on a hand release, says why, and closes by itself',
  () => {
    run(UNFILED, JSON.stringify(ruled()));
    const [row] = list();
    const got = paste(row.why);
    assert.equal(got.status, 1);
    assert.match(got.stderr, /nothing to open: the ruling is being acted/);
    assert.match(got.stderr, /closes by itself when the work is confirmed/);
    assert.match(got.stderr, /operations manager/);
    dropEnded(root);
    assert.equal(list().length, 1, 'still waiting: the row stays');
    const kept = readKept(row.talkFile, {});
    kept.talks[0].acted = { words: 'Cut.' };
    fs.writeFileSync(row.talkFile, JSON.stringify(kept));
    dropEnded(root);
    assert.deepEqual(list(), []);
  });

test('a row whose talk file is gone is closed by the printed command',
  () => {
    run(UNFILED, JSON.stringify(quiet()));
    const [row] = list();
    fs.rmSync(row.talkFile);
    const got = paste(row.why);
    const [, close] = /To close it: (.*)$/m.exec(got.stderr);
    const closed = spawnSync('bash', ['-lc', close], { cwd: os.tmpdir(),
      encoding: 'utf8', env: { HOME: os.homedir(), PATH: '/usr/bin:/bin' } });
    assert.equal(closed.status, 0, closed.stderr);
    assert.deepEqual(list(), []);
  });
