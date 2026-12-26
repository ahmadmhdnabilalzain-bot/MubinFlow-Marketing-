// An id taken by an unfinished talk on another matter: the new matter gets
// a talk of its own under its own id, and the earlier one stays where it is.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { talkShelf } from './lib/talk-shelf.mjs';
import { releaseHeld } from './lib/talk-release.mjs';
import { held } from './lib/talk-ruling.mjs';

const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'own-matter-'));
/** A talk that waits for its answerer, opened on `words`. */
const open = (id, words) => ({ id, state: 'open', channel: 'floor-judge',
  asker: 'creative-director', to: 'web-developer', turns: [{
    kind: 'question', by: 'creative-director', text: words,
    at: '2026-01-01T00:00:00Z' }] });
/** The same, held: its answerer was asked and never said a word. */
const quiet = (id, words) => {
  const t = open(id, words);
  t.turns.push(...[1, 2, 3].map((n) => ({ kind: 'event',
    by: 'web-developer', text: 'web-developer gave no confirmation.',
    at: `2026-01-01T0${n}:00:00Z`, refusal: true, silent: true })));
  return t;
};

test('the new matter is filed beside, under an id of its own', () => {
  const shelf = talkShelf(temp());
  shelf.put(open('f1', 'Crowded.'));
  const next = open('f1', 'Too small.');
  shelf.put(next);
  assert.notEqual(next.id, 'f1');
  assert.equal(shelf.get('f1').turns[0].text, 'Crowded.');
  assert.equal(shelf.get(next.id).turns[0].text, 'Too small.');
  // the same talk put again keeps its id and its one file
  shelf.put(next);
  shelf.put(shelf.get('f1'));
  assert.equal(shelf.get(next.id).turns[0].text, 'Too small.');
});

test('a release of the earlier talk really asks it again', () => {
  const dir = temp();
  const shelf = talkShelf(dir);
  shelf.put(quiet('f1', 'Crowded.'));
  assert.ok(held(shelf.get('f1')), 'the earlier talk is held');
  shelf.put(open('f1', 'Too small.'));
  releaseHeld(dir, 'Ask again.', 'account-manager', 'f1');
  assert.ok(!held(shelf.get('f1')), 'the earlier talk is still held');
  assert.equal(shelf.get('f1').turns[0].text, 'Crowded.');
});

const PUT = `import './tools/lib/ts-load.mjs';
const { talkShelf } = await import('./tools/lib/talk-shelf.mjs');
const [dirs, words, at] = process.argv.slice(1);
const put = (dir) => talkShelf(dir).put({ id: 'f1', state: 'open',
  turns: [{ text: words, at: '2026-01-01T00:00:00Z' }] });
while (Date.now() < Number(at));
JSON.parse(dirs).forEach((dir, i) => {
  while (Date.now() < Number(at) + i * 30);
  put(dir);
});`;

test('two processes putting at once lose no talk, 20 of 20', async () => {
  const dirs = Array.from({ length: 20 }, temp);
  const at = String(Date.now() + 3000);
  await Promise.all(['one', 'two'].map((words) => new Promise((done, no) => {
    spawn(process.execPath, ['--import', 'tsx', '--input-type=module', '-e',
      PUT, JSON.stringify(dirs), words, at], { stdio: 'inherit' })
      .on('exit', (code) => (code ? no(new Error(`exit ${code}`)) : done()));
  })));
  const lost = dirs.filter((dir) => new Set(fs.readdirSync(dir)
    .filter((f) => f.startsWith('talk-')).map((f) => JSON.parse(
      fs.readFileSync(path.join(dir, f), 'utf8')).turns[0].text)).size < 2);
  assert.equal(lost.length, 0);
});

test('a talk with no turns counts as no talk', () => {
  const shelf = talkShelf(temp());
  shelf.put({ id: 'f1', turns: [] });
  assert.equal(shelf.get('f1'), undefined);
  const next = open('f1', 'Crowded.');
  shelf.put(next);
  assert.equal(next.id, 'f1');
  assert.equal(shelf.get('f1').turns[0].text, 'Crowded.');
});

test('a long id has a file name of bounded length', () => {
  const dir = temp();
  const shelf = talkShelf(dir);
  const [one, two] = ['a', 'b'].map((end) => `${'x'.repeat(300)}${end}`);
  shelf.put(open(one, 'Crowded.'));
  shelf.put(open(two, 'Too small.'));
  const again = open(one, 'Too dark.');
  shelf.put(again);
  assert.equal(shelf.get(one).turns[0].text, 'Crowded.');
  assert.equal(shelf.get(two).turns[0].text, 'Too small.');
  assert.equal(shelf.get(again.id).turns[0].text, 'Too dark.');
  for (const f of fs.readdirSync(dir)) assert.ok(f.length < 200, f);
});

const { marketingTalkJudged, marketingTalkLine, marketingTalkNextId } =
  await import('../packages/engine/src/marketing/talk-verdict.ts');

/** A judge's verdict on 'piece-1', by the base id as every road asks. */
const verdict = (words, minute, open_ = words) => ({ id: 'piece-1',
  client: 'c', channel: 'floor-judge', opener: 'creative-director',
  answerer: 'web-developer', open: open_, words,
  at: `2026-01-01T00:0${minute}:00Z` });
const onFile = (dir) => fs.readdirSync(dir).filter((f) => f
  .startsWith('talk-'));
/** Two runs judging at once: both look before either files. */
const atOnce = async (one, two) => {
  const dir = temp();
  const [a, b] = [talkShelf(dir), talkShelf(dir)];
  await Promise.all([marketingTalkJudged(a, one),
    marketingTalkJudged(b, two)]);
  return { dir, shelf: a };
};

test('two runs judging the same piece at once are one talk', async () => {
  const { dir } = await atOnce(verdict('Crowded.', 1),
    verdict('Crowded.', 2));
  assert.equal(onFile(dir).length, 1);
});

test('two matters at once: both asked, and both end', async () => {
  const { dir, shelf } = await atOnce(verdict('Crowded.', 1),
    verdict('Too small.', 2));
  assert.equal(onFile(dir).length, 2);
  const line = await marketingTalkLine(shelf, 'piece-1');
  assert.equal(line.length, 2);
  assert.equal(line.at(-1).id, 'piece-1');
  assert.equal(marketingTalkNextId(line, 'piece-1'), 'piece-1');
  // the maker's new piece is read, and passed, by the base id
  await marketingTalkJudged(shelf, { ...verdict('', 3, 'Still off.'),
    words: 'Still off.', mended: 'I moved it.' });
  for (const t of await marketingTalkLine(shelf, 'piece-1')) {
    assert.ok(t.turns.some((x) => x.text === 'I moved it.'), t.id);
  }
  await marketingTalkJudged(shelf, { ...verdict('', 4, null),
    words: 'It reads well now.', mended: 'It is done.' });
  assert.deepEqual(onFile(dir).map((f) => JSON.parse(fs.readFileSync(
    path.join(dir, f), 'utf8')).state), ['confirmed', 'confirmed']);
});
