// What the look cannot try never holds an order by itself: the reviewer is
// shown the whole page with the part's source; a held "cannot say" goes on
// by a person's one press, for that build only.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pageReviewStep } from './lib/page-review.mjs';
import { contextFor, order, run }
  from './lib/page-review-testkit.mjs';
import { read, rows } from './lib/page-refused-testkit.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const BOOK = '<meta charset="utf-8"><h1>Book</h1><button>Reserve</button>';
const TREE = '<div><template shadowrootmode="closed"><style>a:hover{color:'
  + '#fff}</style><a href="#x">Hidden offer</a></template></div>';

/** A first build whose home page holds `body`; `bad` fails the ask that
 * shows it. */
function build(body, bad) {
  const file = order();
  const dir = path.join(path.dirname(file), 'build');
  fs.appendFileSync(path.join(dir, 'index.html'), body);
  fs.writeFileSync(path.join(dir, 'book.html'), BOOK);
  const asks = [];
  const seats = { pages: async (q) => {
    asks.push(q);
    const met = !(bad && q.files.some((f) => f.name.includes(bad)));
    return { costUsd: 0, model: 'judge-test',
      text: JSON.stringify({ met, words: met ? 'Right.' : 'Broken.' }) };
  } };
  return { file, asks, seats };
}
const tasks = (asks) => asks.map((q) => q.task).join('\n');
const names = (asks) => asks.flatMap((q) => q.files.map((f) => f.name));
const FRAME = '<iframe src="book.html"></iframe>';

for (const [what, body, source] of [['its own frame', FRAME, ''],
  ['a closed tree', TREE, 'Hidden offer'],
  ['both', FRAME + TREE, 'Hidden offer']]) {
  test(`${what}: reviewed and filed, never held`, async () => {
    const { file, asks, seats } = build(body);
    const { done, filed } = await run(file, 9, seats);
    assert.deepEqual(done, { ok: true });
    assert.equal(filed.length, 1);
    assert.deepEqual(rows(file), []);
    assert.ok(names(asks).some((n) => n.includes('book.html@1440')));
    if (source) {
      assert.match(tasks(asks), /were not tried by the tool/);
      assert.ok(tasks(asks).includes(source), 'no source');
    }
  });
}

test('a real fault inside the frame reaches the reviewer', async () => {
  const { file, seats } = build(FRAME, 'book.html');
  const { done, order: o } = await run(file, 9, seats);
  assert.equal(done.ok, false, JSON.stringify(done));
  assert.equal(o.visualFloor.at(-1).outcome, 'fail');
});

test('held "cannot say": one press goes on, for that build only',
  async () => {
    const { file, asks, seats } = build('');
    const blind = async () => ({ cannot: 'a page would not open' });
    const step = async () => {
      const ctx = contextFor(file, 9, seats);
      ctx.deps.seen = blind;
      return pageReviewStep(ctx);
    };
    assert.equal((await step()).ok, false);
    assert.equal(rows(file).length, 1);
    await releaseRow(file, 'C-1-J1', { matter: rows(file)[0].matter,
      words: 'Go on.', by: 'account-manager' });
    assert.deepEqual(await step(), { ok: true });
    assert.deepEqual(rows(file), []);
    assert.equal(read(file).visualFloor.at(-1).outcome, 'pass');
    assert.match(tasks(asks), /could not tell the whole page/);
    const o = read(file);
    fs.cpSync(path.join(path.dirname(file), 'build'),
      path.join(path.dirname(file), 'build2'), { recursive: true });
    fs.appendFileSync(path.join(path.dirname(file), 'build2', 'index.html'),
      '<p>New.</p>');
    o.records.push({ artifact: 'website-build', kind: 'make',
      buildDir: 'build2' });
    fs.writeFileSync(file, JSON.stringify(o));
    assert.equal((await step()).ok, false, 'went on unasked');
    assert.equal(rows(file).length, 1);
  });

test('a rebuild in the same folder is a new build: asked again', async () => {
  const { file, seats } = build('');
  const step = async () => {
    const ctx = contextFor(file, 9, seats);
    ctx.deps.seen = async () => ({ cannot: 'a page would not open' });
    return pageReviewStep(ctx);
  };
  assert.equal((await step()).ok, false);
  await releaseRow(file, 'C-1-J1', { matter: rows(file)[0].matter,
    words: 'Go on.', by: 'account-manager' });
  assert.deepEqual(await step(), { ok: true });
  // the maker always builds into the same folder
  fs.appendFileSync(path.join(path.dirname(file), 'build', 'index.html'),
    '<p>Rebuilt.</p>');
  const o = read(file);
  o.records.push({ artifact: 'website-build', kind: 'make',
    buildDir: 'build' });
  fs.writeFileSync(file, JSON.stringify(o));
  assert.equal((await step()).ok, false, 'went on unasked');
  assert.equal(rows(file).length, 1);
});

test('rebuilt between the row and the press: the press is not used on it',
  async () => {
    const { file, asks, seats } = build('');
    const step = async (blind) => {
      const ctx = contextFor(file, 9, seats);
      if (blind) ctx.deps.seen = async () => ({ cannot: 'it would not open' });
      return pageReviewStep(ctx);
    };
    const release = () => releaseRow(file, 'C-1-J1', {
      matter: rows(file)[0].matter, words: 'Go on.', by: 'account-manager' });
    const rebuild = (words) => {
      fs.appendFileSync(path.join(path.dirname(file), 'build', 'index.html'),
        words);
      const o = read(file);
      o.records.push({ artifact: 'website-build', kind: 'make',
        buildDir: 'build' });
      fs.writeFileSync(file, JSON.stringify(o));
    };
    assert.equal((await step(true)).ok, false);
    rebuild('<p>Rebuilt before the press.</p>');
    await release();
    assert.equal((await step(true)).ok, false, 'the old yes passed it');
    assert.match(rows(file)[0].why, /rebuilt since; it is looked at again/);
    assert.deepEqual(asks, []);
    await release();
    assert.deepEqual(await step(true), { ok: true });
    rebuild('<p>Once more.</p>');
    assert.equal((await step(false)).ok, true);
    assert.ok(asks.length > 1, 'the new build was not reviewed');
  });

test('a drawing of the site in a frame that reacts is named', async () => {
  const { file, asks, seats } = build(
    '<iframe src="map.svg" width="200" height="80"></iframe>');
  fs.writeFileSync(path.join(path.dirname(file), 'build', 'map.svg'),
    '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="80">'
    + '<style>a:hover{fill:#fff}</style><a href="#x"><text y="20">Branch'
    + '</text></a></svg>');
  assert.deepEqual((await run(file, 9, seats)).done, { ok: true });
  assert.match(tasks(asks), /were not tried by the tool/);
  assert.match(tasks(asks), /a frame in [^\n]*iframe[\s\S]*Branch/);
});
