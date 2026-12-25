// A talk never ends by being written over, unread or spoken for: the
// whole of tools/ is read for the three shapes that did it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { allowed, named, namesOf, rulingUnread, saidByCode, sources,
  talksEmptied, treeOf } from './lib/talk-guard.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const TOOLS = path.join(ROOT, 'tools');
const trees = new Map();
const tree = (file) => {
  if (!trees.has(file)) {
    trees.set(file, treeOf(fs.readFileSync(file, 'utf8'), file));
  }
  return trees.get(file);
};
const read = (file) => (fs.existsSync(file) ? named(tree(file)) : null);
const packages = () => fs.readdirSync(path.join(ROOT, 'packages'))
  .map((p) => path.join(ROOT, 'packages', p, 'src'))
  .filter((d) => fs.existsSync(d)).flatMap(sources);
const TREES = { 'tools/': sources(TOOLS), 'packages/': packages() };
const hitsOf = (check, files) => files.flatMap((f) => {
  const got = check(tree(f), namesOf(tree(f), f, read));
  const lines = got.length ? fs.readFileSync(f, 'utf8').split('\n') : [];
  return got.map(([line, why]) => ({ file: path.relative(ROOT, f),
    at: line, text: lines[line - 1].trim(), why }));
});
const CHECKS = [talksEmptied, rulingUnread, saidByCode];
const ROWS = JSON.parse(fs.readFileSync(path.join(TOOLS,
  'talk-guard-allowed.json'), 'utf8'));
const ALL = Object.fromEntries(Object.entries(TREES).map(([n, files]) =>
  [n, CHECKS.map((c) => hitsOf(c, files))]));
const found = (name, check) => allowed(ALL[name][CHECKS.indexOf(check)],
  ROWS).left.map((h) => `${h.file}:${h.at} ${h.why}`);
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
  // handed to a call whose own result is dropped, nothing has read it
  assert.equal(planted(rulingUnread, `async function f() {
    console.log(await judgeTalk(t, {})); }`), 1);
  assert.equal(planted(rulingUnread, `async function f() {
    await shelf.put(await marketingTalkUp(t, seats)); }`), 1);
  assert.equal(planted(rulingUnread, `async function settle(page) {}
    async function f() { await settle(page); }`), 0);
  assert.equal(planted(rulingUnread, `function f() { let settle;
    new Promise((r) => { settle = r; }); settle(1); }`), 0);
  assert.equal(planted(rulingUnread, `import { settle } from './sim';
    function f() { settle(cloth); }`), 0);
});

test('words code wrote under an agent are seen', () => {
  assert.equal(planted(saidByCode, `const M = 'made again';
    settle(t, { channel: 'c', opener: a, again: () => M });`), 1);
  assert.equal(planted(saidByCode, `settle(t, { channel: 'c', opener: a,
    answer: 'Mended.', read: () => ({ settled: true,
    words: x || 'it reads' }) });`), 2);
  assert.equal(planted(saidByCode, `settle(t, { channel: 'c', opener: a,
    answer: said.words, again: () => mend(said.join('; ')) });`), 0);
  // a label beside the value is a word too: such a line takes a row
  assert.equal(planted(saidByCode, `settle(t, { channel: 'c',
    opener: a, answer: words(spec.answer, 'answer') });`), 1);
  assert.equal(planted(saidByCode, `const M = 'sent back mended';
    settle(t, { ...spec(c), again: async () => M });`), 1);
  assert.equal(planted(saidByCode, `const M = 'made again';
    const again = async () => M;
    settle(t, { ...spec, read: look, again });`), 1);
});

test('a word handed to a call is still code\'s', () => {
  assert.equal(planted(saidByCode, `settle(t, { channel: 'c', opener: a,
    answer: String('mended') });`), 1);
});

test('a question opened as an event is nobody\'s words', () => {
  const open = (more) => `marketingTalkOpen({ channel: c, opener: a,
    question: 'A piece was handed over.'${more} });`;
  assert.equal(planted(saidByCode, open('')), 1);
  assert.equal(planted(saidByCode, open(`, event: 'opener'`)), 0);
});

test('an allowed row must still name a hit, and say why', () => {
  const hits = [{ file: 'a', text: 'talks: [],' }];
  const row = { file: 'a', line: 'talks: [],', reason: 'never talked' };
  assert.deepEqual(allowed(hits, [row]), { left: [], dead: [] });
  assert.equal(allowed(hits, [{ ...row, line: 'gone' }]).dead.length, 1);
  assert.deepEqual(allowed(hits, [{ ...row, reason: ' ' }]).left, hits);
});

test('no row of the allowed list is dead', () => {
  assert.deepEqual(allowed(Object.values(ALL).flat(2), ROWS).dead, []);
});

for (const name of Object.keys(TREES)) {
  test(`no talk in ${name} is written over`, () => {
    assert.ok(TREES[name].length > 500);
    assert.deepEqual(found(name, talksEmptied), []);
  });
  test(`every ruling in ${name} is read`, () => {
    assert.deepEqual(found(name, rulingUnread), []);
  });
  test(`no turn in ${name} is written by code`, () => {
    assert.deepEqual(found(name, saidByCode), []);
  });
}
