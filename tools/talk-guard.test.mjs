// A talk never ends by being written over, unread or spoken for: the
// whole of tools/ is read for the three shapes that did it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { named, namesOf, rulingUnread, saidByCode, sources,
  talksEmptied, treeOf } from './lib/talk-guard.mjs';

const TOOLS = new URL('.', import.meta.url).pathname;
const trees = new Map();
const tree = (file) => {
  if (!trees.has(file)) {
    trees.set(file, treeOf(fs.readFileSync(file, 'utf8')));
  }
  return trees.get(file);
};
const read = (file) => (fs.existsSync(file) ? named(tree(file)) : null);
const found = (check) => sources(TOOLS).flatMap((f) =>
  check(tree(f), namesOf(tree(f), f, read)).map(([line, why]) =>
    `tools/${path.relative(TOOLS, f)}:${line} ${why}`));
const planted = (check, code) => {
  const t = treeOf(code);
  return check(t, named(t)).length;
};

test('an empty talks list over an open talk is seen', () => {
  assert.equal(planted(talksEmptied, `file({ talks: [] });`), 1);
  assert.equal(planted(talksEmptied, `const kept = same ? had : {};
    const r = { talks: kept.talks ?? [] };`), 1);
  assert.equal(planted(talksEmptied,
    `const r = { ...row, talks: row.talks ?? [] };`), 0);
});

test('a ruling nobody reads is seen', () => {
  assert.equal(planted(rulingUnread, `async function f() {
    await settle(t, { channel: 'c' }); }`), 1);
  assert.equal(planted(rulingUnread, `async function f() {
    await wrap(() => received(t, { channel: 'c' })); }`), 1);
  assert.equal(planted(rulingUnread, `async function f() {
    const talk = await judgeTalk(t, {}); return ruledStop(talk); }`), 0);
  assert.equal(planted(rulingUnread,
    `const go = (t) => settle(t, { channel: 'c' });`), 0);
});

test('words code wrote under an agent are seen', () => {
  assert.equal(planted(saidByCode, `const M = 'made again';
    settle(t, { channel: 'c', opener: a, again: () => M });`), 1);
  assert.equal(planted(saidByCode, `settle(t, { channel: 'c', opener: a,
    answer: 'Mended.', read: () => ({ settled: true,
    words: x || 'it reads' }) });`), 2);
  assert.equal(planted(saidByCode, `settle(t, { channel: 'c', opener: a,
    answer: said.words, again: () => mend(said.join('; ')) });`), 0);
  assert.equal(planted(saidByCode, `const M = 'sent back mended';
    settle(t, { ...spec(c), again: async () => M });`), 1);
  assert.equal(planted(saidByCode, `const M = 'made again';
    const again = async () => M;
    settle(t, { ...spec, read: look, again });`), 1);
});

/** Right as they are: file -> why no talk can be under it. */
const NEVER_HELD = {
  'tools/lib/make-signoff.mjs': 'the client\'s own approval, a new record '
    + 'of a word typed: no agent talks about it',
};

test('no talk in tools/ is written over', () => {
  assert.ok(sources(TOOLS).length > 500);
  assert.deepEqual(found(talksEmptied).filter((hit) =>
    !NEVER_HELD[hit.split(':')[0]]), []);
});

test('every ruling in tools/ is read', () => {
  assert.deepEqual(found(rulingUnread), []);
});

test('no turn in tools/ is written by code', () => {
  assert.deepEqual(found(saidByCode), []);
});
