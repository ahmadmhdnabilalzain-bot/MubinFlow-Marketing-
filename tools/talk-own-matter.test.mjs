// One unfinished talk an id: a second run that opens its own talk under the
// id waits, told in one row, and no verdict passes a piece it was not about.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { talkShelf } from './lib/talk-shelf.mjs';

const { marketingTalkJudged } = await import(
  '../packages/engine/src/marketing/talk-verdict.ts');
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'own-matter-'));
const root = temp();
process.env.MF_JOBS_ROOT = root;
const rows = () => {
  const file = path.join(root, 'held.json');
  return fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
};
/** A verdict on 'piece-1': `words` found wrong, or a new piece handed. */
const verdict = (minute, extra) => ({ id: 'piece-1', client: 'c',
  channel: 'floor-judge', opener: 'creative-director',
  answerer: 'web-developer', at: `2026-01-01T00:0${minute}:00Z`,
  open: null, ...extra });
const wrong = (minute, words) => verdict(minute, { open: words, words });
/** Two runs judging at once: both look before either files. */
const atOnce = async (one, two) => {
  const dir = temp();
  const got = await Promise.allSettled([one, two].map((v) =>
    marketingTalkJudged(talkShelf(dir), v)));
  return { dir, shelf: talkShelf(dir), refused: got.filter((g) => g.status
    === 'rejected').map((g) => g.reason.message) };
};

const CASES = {
  'the same piece judged twice': [wrong(1, 'Crowded.'),
    wrong(2, 'Crowded.')],
  'two matters found on one piece': [wrong(1, 'Crowded.'),
    wrong(2, 'Too small.')],
  'two pieces handed under one id': [verdict(1, { handed: 'Piece A.' }),
    verdict(2, { handed: 'Piece B.' })],
};

for (const [name, [one, two]] of Object.entries(CASES)) {
  test(`${name} at once: one talk, the other waits and is told`,
    async () => {
      fs.rmSync(path.join(root, 'held.json'), { force: true });
      const { dir, shelf, refused } = await atOnce(one, two);
      assert.equal(refused.length, 1, 'one run is refused');
      assert.match(refused[0], /waits/);
      assert.equal(fs.readdirSync(dir).length, 1);
      assert.deepEqual(rows().map((r) => r.matter), ['piece-waits/piece-1']);
      // once the first talk ends, the row goes
      shelf.put({ ...shelf.get('piece-1'), state: 'confirmed' });
      assert.deepEqual(rows(), []);
    });
}

test('the talk on file goes on under its own id, no row', async () => {
  fs.rmSync(path.join(root, 'held.json'), { force: true });
  const shelf = talkShelf(temp());
  await marketingTalkJudged(shelf, wrong(1, 'Crowded.'));
  await marketingTalkJudged(shelf, { ...wrong(2, 'Still crowded.'),
    mended: 'I moved it.' });
  assert.ok(shelf.get('piece-1').turns.length > 2);
  assert.deepEqual(rows(), []);
});

const PUT = `import './tools/lib/ts-load.mjs';
const { talkShelf } = await import('./tools/lib/talk-shelf.mjs');
const [dirs, words, at] = process.argv.slice(1);
const put = (dir) => { try { talkShelf(dir).put({ id: 'f1', state: 'open',
  turns: [{ text: words, at: '2026-01-01T00:00:00Z' }] }); }
  catch (e) { if (!/waits/.test(e.message)) throw e; } };
while (Date.now() < Number(at));
JSON.parse(dirs).forEach((dir, i) => {
  while (Date.now() < Number(at) + i * 30);
  put(dir);
});`;

test('two processes putting at once: the first stays, 20 of 20', async () => {
  const dirs = Array.from({ length: 20 }, temp);
  const at = String(Date.now() + 3000);
  await Promise.all(['one', 'two'].map((words) => new Promise((done, no) => {
    spawn(process.execPath, ['--import', 'tsx', '--input-type=module', '-e',
      PUT, JSON.stringify(dirs), words, at], { stdio: 'inherit' })
      .on('exit', (code) => (code ? no(new Error(`exit ${code}`)) : done()));
  })));
  assert.equal(dirs.length, 20);
  for (const dir of dirs) assert.equal(fs.readdirSync(dir).length, 1);
});

test('a talk with no turns counts as no talk', () => {
  const shelf = talkShelf(temp());
  shelf.put({ id: 'f1', turns: [] });
  assert.equal(shelf.get('f1'), undefined);
  shelf.put({ id: 'f1', turns: [{ text: 'Crowded.' }] });
  assert.equal(shelf.get('f1').turns[0].text, 'Crowded.');
});

test('a long id has a file name of bounded length', () => {
  const dir = temp();
  const shelf = talkShelf(dir);
  const [one, two] = ['a', 'b'].map((end) => `${'x'.repeat(300)}${end}`);
  shelf.put({ id: one, turns: [{ text: 'Crowded.' }] });
  shelf.put({ id: two, turns: [{ text: 'Too small.' }] });
  assert.equal(shelf.get(one).turns[0].text, 'Crowded.');
  assert.equal(shelf.get(two).turns[0].text, 'Too small.');
  for (const f of fs.readdirSync(dir)) assert.ok(f.length < 200, f);
});
