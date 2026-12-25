// Proves unit M1 (arabic-editor: grammar, quality tools, culture) landed.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { score, weigh } from '../skills/arabic-editor/scripts/mqm-score.mjs';
import { key, groups } from '../skills/arabic-editor/scripts/search-key.mjs';

const REPO = path.resolve(import.meta.dirname, '..');
const PACK = path.join(REPO, 'skills/arabic-editor');
const read = (p) => fs.readFileSync(path.join(PACK, p), 'utf8');
const D = 'library/m1/';
const TOPICS = [
  'verbs-and-prepositions', 'formal-case-endings',
  'sentence-order-and-readability', 'back-translation',
  'mqm-and-iso-17100', 'translation-memory-and-cat',
  'nlp-tools-and-corpora', 'arabic-search-rules',
  'ui-strings-and-print-proof', 'speech-phoneme-hints',
  'greetings-table', 'official-titles', 'terms-to-avoid',
  'slang-and-youth-arabic', 'name-form-choice',
];
const PLAYBOOKS = ['play-formal-copy-review', 'play-strings-and-print-proof',
  'play-culture-and-name-check'];
const ALL = [...TOPICS, ...PLAYBOOKS, 'm1-examples']
  .map((n) => `${D}${n}.md`);

test('1 every topic has a file at the bar: trap, Choosing, why not', () => {
  for (const n of TOPICS) {
    const t = read(`${D}${n}.md`);
    assert.ok(t.includes('Verified: 2026-12-14'), `${n} lacks Verified`);
    assert.ok(/^## Choosing/m.test(t), `${n} lacks a Choosing part`);
    assert.ok(/trap/i.test(t), `${n} names no trap`);
    assert.ok(/Why not/.test(t), `${n} does not say why not`);
    assert.ok(t.split('\n').length < 300, `${n} is over 300 lines`);
  }
});

test('1 sources S10000 to S10017 are listed, read on the day, cited', () => {
  const src = read('sources.md');
  const body = ALL.map((f) => read(f)).join('\n');
  const block = src.slice(src.indexOf('## S10000\n'));
  for (let id = 10000; id <= 10017; id++) {
    assert.ok(block.includes(`## S${id}\n`), `S${id} missing`);
  }
  const ids = [...block.matchAll(/^## S(\d+)$/gm)].map((m) => Number(m[1]));
  const mine = ids.filter((i) => i >= 10000 && i < 10100);
  assert.equal(mine.length, 18);
  for (const id of mine) {
    const part = block.slice(block.indexOf(`## S${id}\n`));
    const first = part.slice(0, part.indexOf('\n## ', 4) > 0
      ? part.indexOf('\n## ', 4) : part.length);
    assert.ok(first.includes('retrieved: 2026-12-14'), `S${id} read date`);
  }
  for (const id of [10000, 10001, 10002, 10003, 10004, 10005, 10006, 10008,
    10009, 10010, 10011, 10012, 10013, 10014, 10015, 10016, 10017]) {
    assert.ok(body.includes(`S${id}]`), `S${id} is never cited`);
  }
});

test('2 what was run is said, and the claims match the scripts', () => {
  const ex = read(`${D}m1-examples.md`);
  assert.ok(ex.includes('total 8 and\n53.3 per 1000'));
  assert.deepEqual(score([{ level: 3 }, { level: 4 }, { level: 4 },
    { level: 4 }, { level: 5 }], 150).per1000, 53.3);
  assert.equal(score([{ level: 4 }, { level: 4 }, { level: 4 },
    { level: 5 }], 150).per1000, 20);
  assert.equal(key('أبوظبي مول', { compact: true }), 'ابوظبيمول');
  assert.ok(read(`${D}ui-strings-and-print-proof.md`)
    .includes('`الأطراف` came out as `األطراف`'));
});

test('3 a playbook per area with steps and gate; fixtures invented', () => {
  for (const n of PLAYBOOKS) {
    const t = read(`${D}${n}.md`);
    assert.ok(t.includes('## Trigger') && /^## Steps/m.test(t), n);
    assert.ok(t.includes('## Quality gate'), `${n} lacks a quality gate`);
  }
  const ex = read(`${D}m1-examples.md`);
  // the line audit renamed the third invented client
  assert.ok(/Daleel/.test(ex) && /Rasid/.test(ex) && /Mawj/.test(ex));
  assert.ok(/invented/i.test(ex));
});

test('4 the scripts have two cases each, one an edge', () => {
  for (const f of ['mqm-score', 'search-key']) {
    const t = read(`scripts/${f}.test.mjs`);
    assert.ok((t.match(/^test\(/gm) ?? []).length >= 2, f);
    assert.ok(/edge/i.test(t), `${f} has no edge case`);
  }
  assert.throws(() => score([], 0));
  assert.equal(weigh({ level: 5 }), 0);
  assert.equal(groups(['عبد الله', 'عبدالله'], { compact: true }).length, 1);
});

test('5 at least 30 questions, a third expert, eight selection', () => {
  const dir = path.join(REPO, 'evals/arabic-editor');
  const files = fs.readdirSync(dir)
    .filter((f) => /^m1-questions(-\d+)?\.md$/.test(f));
  assert.ok(files.length >= 2, 'questions must be split');
  let n = 0; let expert = 0; let selection = 0;
  for (const f of files) {
    const t = fs.readFileSync(path.join(dir, f), 'utf8');
    assert.ok(t.split('\n').length <= 300, `${f} is over 300 lines`);
    for (const h of t.match(/^### QM\d+ \[\w+\]/gm) ?? []) {
      n++;
      if (h.includes('[expert]')) expert++;
      if (h.includes('[selection]')) selection++;
    }
  }
  assert.ok(n >= 30, `only ${n} questions`);
  assert.ok(expert * 3 >= n, `${expert} expert of ${n}`);
  assert.ok(selection >= 8, `${selection} selection`);
});

test('6 the index links every file and the Router has one item', () => {
  const group = read(`${D}index.md`);
  for (const f of ALL) {
    assert.ok(group.includes(`](${path.basename(f)})`), `index lacks ${f}`);
  }
  const skill = read('SKILL.md');
  assert.ok(skill.split('\n').length <= 251, 'SKILL.md is over 250 lines');
  assert.equal(skill.split('](library/m1/index.md)').length - 1, 1);
});

test('7 the craft maps mark the topics held with their file', () => {
  const dir = path.join(REPO, 'docs/assessment/craft-map');
  const maps = ['arabic-editor.md', 'arabic-editor-2.md']
    .map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
  const held = (maps.match(/arabic-editor\/library\/m1\//g) ?? []).length;
  assert.ok(held >= 22, `only ${held} map lines point at library/m1`);
  assert.ok(!/\*\*(thin|missing)\*\*/.test(maps));
  assert.ok(/Topics: 74\. Held: 74\. Thin: 0\. Missing: 0\./.test(maps));
});
