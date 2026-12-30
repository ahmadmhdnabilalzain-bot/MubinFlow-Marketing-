// A talk never ends by being written over, unread or spoken for: the
// whole of tools/ is read for the three shapes that did it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { allowed, named, namesOf, rulingUnread, saidByCode, sources,
  talksEmptied, treeOf } from './lib/talk-guard.mjs';
import { turnsByCode } from './lib/talk-guard-turns.mjs';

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
const CHECKS = [talksEmptied, rulingUnread, saidByCode, turnsByCode];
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
  assert.equal(planted(rulingUnread, `async function f() {
    await shelf.put(await marketingTalkUp(t, seats)); }`), 0);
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
  assert.equal(planted(saidByCode, `settle(t, { channel: 'c',
    opener: a, answer: words(spec.answer, 'answer') });`), 0);
  assert.equal(planted(saidByCode, `const M = 'sent back mended';
    settle(t, { ...spec(c), again: async () => M });`), 1);
  assert.equal(planted(saidByCode, `const M = 'made again';
    const again = async () => M;
    settle(t, { ...spec, read: look, again });`), 1);
});

test('a question opened as an event is nobody\'s words', () => {
  const open = (more) => `marketingTalkOpen({ channel: c, opener: a,
    question: 'A piece was handed over.'${more} });`;
  assert.equal(planted(saidByCode, open('')), 1);
  assert.equal(planted(saidByCode, open(`, event: 'opener'`)), 0);
});

test('a bare event is a fact of code, not words', () => {
  const t = (again, more = 'answer: a.text,') => planted(saidByCode,
    `settle(t, { channel: 'c', opener: a, ${more} again: ${again} });`);
  assert.equal(t(`() => ({ event: 'The work was made again.' })`), 0);
  assert.equal(planted(saidByCode, `const M = { event: 'Made again.' };
    settle(t, { ...spec, read: look, again: () => M });`), 0);
  // an event beside fixed words, or one that speaks as a seat
  assert.equal(t(`() => ({ event: 'Made.', words: 'done as asked' })`), 1);
  for (const said of ['I have mended it.', 'Agreed, made again.',
    'Confirmed by the maker.', 'The point is accepted.']) {
    assert.equal(t(`() => ({ event: '${said}' })`), 1, said);
  }
  // on a question nothing was handed over: an event answers nothing
  assert.equal(t(`() => ({ event: 'The work was made again.' })`, ''), 1);
});

test('a talk handed to a printer is not read', () => {
  const t = (code) => planted(rulingUnread, `async function f() {
    ${code} }`);
  assert.equal(t('console.log(await judgeTalk(t, {}));'), 1);
  assert.equal(t('console.log(JSON.stringify(await settle(t, {})));'), 1);
  assert.equal(t('process.stdout.write(String(await settle(t, {})));'), 1);
  assert.equal(t('const s = String(await settle(t, {})); use(s);'), 0);
});

test('a fixed word turned into text is still code\'s', () => {
  assert.equal(planted(saidByCode, `settle(t, { channel: 'c', opener: a,
    answer: said, again: () => String('mended') });`), 1);
});

test('what a seat is asked is not what it says', () => {
  const t = (code, key = 'again') => planted(saidByCode, `${code.def ?? ''}
    settle(t, { channel: 'c', opener: a, answer: said,
      ${key}: ${code.run ?? code} });`);
  const word = 'async function word(o, seat, task) { return o.ask(task); }';
  assert.equal(t({ def: word, run:
    `async () => word(o, READER, 'Read it again.')` }), 0);
  assert.equal(t(`async () => say(WRITER, 'answer', 'Answer briefly.')`), 0);
  assert.equal(planted(saidByCode, `settle(t, { channel: 'c', opener: a,
    read: async () => ({ settled: true,
      words: await word(o, READER, 'Say what you read.') }) });`), 0);
  // a helper that only dresses up code's own line is still code's
  assert.equal(t(`() => words('Mended.')`), 1);
  assert.equal(t({ def: `const say = () => 'I have mended it.';`,
    run: '() => say(t)' }), 1);
});

test('an event where an answer or a yes is due is speech', () => {
  const spec = (k) => planted(saidByCode, `settle(t, { channel: 'c',
    opener: a, event: 'opener', again: go, ${k} });`);
  assert.equal(spec(`answer: { event: 'The work was made again.' }`), 1);
  assert.equal(planted(saidByCode, `const x = { settled: true,
    words: { event: 'The work was made again.' } };`), 1);
});

test('a fact beside the maker\'s own words is not words', () => {
  const later = `const later = (file, words) => async () => ({
    event: filed(file), words });
    const filed = (f) => \`version of \${f}\`;
    const drawn = 'The picture is drawn.';`;
  const t = (again) => planted(saidByCode, `${later}
    settle(t, { channel: 'c', opener: a, answerer: b, event: 'opener',
      again: ${again} });`);
  assert.equal(t('later(drawn, said)'), 0);
  assert.equal(t('later(drawn)'), 0);
  assert.equal(t(`later(drawn, 'Mended.')`), 1);
  assert.equal(t(`() => ({ event: 'I agreed.', words: said })`), 1);
});

test('a text passed once as a fact is still code\'s words', () => {
  const t = (first) => planted(saidByCode, `
    const AGAIN = 'The work was made again.';
    settle(t, { channel: 'c', opener: a, answerer: b, handed: h, read,
      again: async () => { if (x) return ${first}; return AGAIN; } });`);
  assert.equal(t('{ event: AGAIN }'), 1);
  assert.equal(t('later(AGAIN)'), 1);
});

test('a seat\'s label never stands in for its words', () => {
  const t = (x) => planted(saidByCode, `answered(run, t, ${x});`);
  assert.equal(t(`a.reasons.join('; ') || a.stance`), 1);
  assert.equal(t(`(r.reasons ?? []).join('; ') || r.verdict`), 1);
  assert.equal(t(`reasons.join('; ') || verdict`), 1);
  assert.equal(t('got.words ?? r.verdict'), 1);
  assert.equal(t('rec.ruled || r.verdict'), 0);
  assert.equal(t('v.reason ?? v.verdict'), 0);
  assert.equal(t(`a.reasons.join('; ') || LATER`), 0);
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
    assert.deepEqual([...found(name, saidByCode),
      ...found(name, turnsByCode)], []);
  });
}

test('code words filed as a turn are seen in part of a talk', () => {
  const seen = (code) => planted(turnsByCode,
    `import './talks.mjs';\n${code}`);
  assert.equal(seen(`step(o, s, { again: async () => 'I have sent it.' });`),
    1);
  assert.equal(seen(`const said = (v) => v;
    step(o, s, { again: (w) => said('I mended it.') });`), 1);
  assert.equal(seen(`const M = 'made again';
    step(o, s, { again: async () => { await mend(); return M; } });`), 1);
  assert.equal(seen(`step(o, s, { read: async () => ({ settled: false,
    words: all.join('; ') || JSON.stringify({ buyer }) }) });`), 1);
  assert.equal(seen('step(o, s, { have: (who) => `${who} has it` });'), 1);
  // a reader answers with an object: a bare string it passes on is a flag
  assert.equal(seen(`const seen = (t) => (t ? null : 'ask');
    step(o, s, { read: async (t) => { const v = seen(t);
      return v === 'ask' ? ask(t) : v; } });`), 0);
  assert.equal(seen('step(o, s, { again: async (w) => '
    + '`Version 2: ${(await ask(w)).done}` });'), 0);
  assert.equal(seen(`step(o, s, { again: async (w) => (await mend(w)).words,
    rule: (t) => say(t.ruler, 'rule', 'the turns'),
    have: (who, t) => say(who, 'have', \`--- \${t.answer}\`),
    read: (t) => say(reviewer, 'confirm', shown(t)) });`), 0);
  assert.equal(seen(`step(o, s, { again: async () => ({ event: 'Filed.' }) });`
  ), 0);
});

test('a list joined by code is nobody\'s yes or no', () => {
  const t = (x) => planted(saidByCode, `const r = async () => (${x});`);
  assert.equal(t(`{ settled: false, words: left.join('; ') }`), 1);
  assert.equal(t(`{ settled: !f.length, words: f.join('; ') || v.words }`),
    1);
  assert.equal(t(`{ settled: false, words: await up.holds(t, left) }`), 0);
  assert.equal(t(`{ settled: false, words: v.words }`), 0);
  assert.equal(t(`{ words: left.join('; ') }`), 0);
});
