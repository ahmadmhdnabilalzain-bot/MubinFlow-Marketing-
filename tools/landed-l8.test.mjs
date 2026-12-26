// Proves unit L8 (copywriter: site, language, practice) landed.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const REPO = path.resolve(import.meta.dirname, '..');
const PACK = path.join(REPO, 'skills/copywriter');
const read = (p) => fs.readFileSync(path.join(PACK, p), 'utf8');
const D = 'library/l8/';
const TOPICS = [
  'site-copy', 'website-case-study', 'deck-and-proposal', 'careers-page',
  'story-craft', 'rhetoric-and-rhythm', 'humour',
  'arabic-saj-and-wordplay', 'plain-language-access',
  'defend-and-concede', 'writer-designer-pair',
  'copy-operations-and-mentoring', 'ghostwriting',
];
const EXAMPLES = ['l8-case-study-najm'];
const ALL = [...TOPICS, ...EXAMPLES].map((n) => `${D}${n}.md`);
const PLAYBOOKS = ['site-copy', 'website-case-study',
  'deck-and-proposal', 'careers-page',
  'defend-and-concede', 'writer-designer-pair',
  'copy-operations-and-mentoring', 'ghostwriting'];

test('1 every topic has a file at the bar: trap, Choosing, why not', () => {
  for (const n of TOPICS) {
    const t = read(`${D}${n}.md`);
    assert.ok(t.includes('Verified: 2026-12-14'), `${n} lacks Verified`);
    assert.ok(/^## Choosing/m.test(t), `${n} lacks a Choosing part`);
    assert.ok(/trap/i.test(t), `${n} names no trap`);
    assert.ok(/Why not/.test(t), `${n} does not say why not`);
    assert.ok(t.split('\n').length < 300, `${n} is over 300 lines`);
    assert.ok(t.includes('not legal advice'), `${n} lacks the legal line`);
  }
});

test('1 the unit\'s remaining sources are listed, dated and cited', () => {
  const src = read('sources.md');
  const body = TOPICS.map((n) => read(`${D}${n}.md`)).join('\n');
  // 9700 and 9701 went with the app-store page (5di)
  for (let id = 9700; id <= 9706; id++) {
    // 9704 and 9705 went with the awards page
    if (id < 9702 || id === 9704 || id === 9705) continue;
    assert.ok(src.includes(`## S${id}\n`), `S${id} missing`);
    assert.ok(body.includes(`[S${id}]`), `S${id} is never cited`);
  }
  assert.ok(!src.includes('## S9707\n'), 'unexpected source id');
});

test('3 a playbook per area with steps and gate; fixtures', () => {
  for (const n of PLAYBOOKS) {
    const t = read(`${D}${n}.md`);
    assert.ok(t.includes('## Trigger') && /^## .*steps/im.test(t), n);
    assert.ok(t.includes('## Quality gate'), `${n} lacks a quality gate`);
  }
  for (const n of EXAMPLES) {
    const t = read(`${D}${n}.md`);
    assert.ok(/Rasid|Najm|Sahaab/.test(t), `${n} has no fixture`);
    assert.ok(/invented/i.test(t), `${n} not marked invented`);
  }
});

test('5 at least 30 questions, a third expert, eight selection', () => {
  const files = fs.readdirSync(path.join(REPO, 'evals/copywriter'))
    .filter((f) => /^l8-questions(-\d+)?\.md$/.test(f));
  assert.ok(files.length >= 2, 'questions must be split at 300 lines');
  let n = 0; let expert = 0; let selection = 0;
  for (const f of files) {
    const t = fs.readFileSync(path.join(REPO, 'evals/copywriter', f), 'utf8');
    assert.ok(t.split('\n').length <= 300, `${f} is over 300 lines`);
    for (const h of t.match(/^### QL\d+ \[\w+\]/gm) ?? []) {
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
  const idx = read('l8-index.md');
  const group = read(`${D}index.md`);
  for (const f of ALL) {
    assert.ok(idx.includes(`](${f})`), `l8-index.md does not link ${f}`);
    assert.ok(group.includes(`](${path.basename(f)})`), `index lacks ${f}`);
  }
  const skill = read('SKILL.md');
  assert.ok(skill.split('\n').length <= 251, 'SKILL.md is over 250 lines');
  const router = skill.split('## Router')[1];
  assert.equal(router.split('](l8-index.md)').length - 1, 1);
  assert.equal(router.split('](library/l8/index.md)').length - 1, 1);
});

test('7 the craft maps mark the topics held with their file', () => {
  const maps = ['copywriter.md', 'copywriter-2.md'].map((f) => fs.readFileSync(
    path.join(REPO, 'docs/assessment/craft-map', f), 'utf8')).join('\n');
  const held = (maps.match(/copywriter\/library\/l8\//g) ?? []).length;
  assert.ok(held >= 12, `only ${held} map lines point at library/l8`);
});
