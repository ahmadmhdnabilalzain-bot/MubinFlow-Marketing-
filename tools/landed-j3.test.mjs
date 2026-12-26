// Checks that unit J3 landed (LEDGER 4gt, 4gw, 4gx, 4gy): document
// frameworks, the checks script, the
// questions, the index, the router item and the craft-map lines.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { run } from '../skills/business-kit/scripts/doc-checks.mjs';

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const PACK = 'skills/business-kit';
const LIB = `${PACK}/library/j3`;
const read = (p) => fs.readFileSync(p, 'utf8');
const FRAMEWORKS = ['document-typography', 'image-rules',
  'office-templates'];
const ALL = [...FRAMEWORKS, 'index'];
const QS = 'evals/business-kit/questions.md';

test('every topic has a file in the unit library', () => {
  for (const n of ALL) assert.ok(fs.existsSync(`${LIB}/${n}.md`), n);
});

test('frameworks hold rule, starting point, trap and Choosing', () => {
  for (const n of FRAMEWORKS) {
    const t = read(`${LIB}/${n}.md`);
    assert.match(t, /^## Choosing$/m, `${n} Choosing`);
    assert.match(t, /Starting point/, `${n} starting point`);
    assert.match(t, /^## Trap$|^Trap:|^## .*[Tt]rap/m, `${n} trap`);
    assert.match(t, /^## Rule|Rule:/m, `${n} rule`);
    assert.match(t, /^## When to depart$/m, `${n} when to depart`);
    assert.match(t, /\(4gx\)/, `${n} why not`);
    assert.match(t, /^## Worked example \(invented\)$/m, `${n} example`);
  }
});

test('the listed S79 sources are cited', () => {
  const src = read(`${PACK}/sources.md`);
  const text = ALL.map((n) => read(`${LIB}/${n}.md`)).join('\n')
    + read(QS);
  const ids = [...src.matchAll(/^## (S79\d\d)$/gm)].map((m) => m[1]);
  assert.deepEqual(ids, [7905, 7906, 7907, 7908, 7909, 7910, 7911,
    7917, 7918].map((i) => `S${i}`));
  for (const id of ids) {
    assert.match(text, new RegExp(`${id}\\b`), `${id} cited`);
  }
  assert.match(src, /retrieved: 2026-12-14/);
});

test('runs are stated and the index says what was run', () => {
  assert.match(read(`${LIB}/document-typography.md`), /Run here/);
  assert.match(read(`${LIB}/image-rules.md`), /Run here/);
  assert.match(read(`${LIB}/index.md`), /What was run here/);
  assert.match(read(`${LIB}/office-templates.md`), OWN);
});

test('the script has two tests per command and runs', () => {
  const t = read(`${PACK}/scripts/doc-checks.test.mjs`);
  for (const cmd of ['scale', 'contrast', 'cpl', 'ppi']) {
    const n = (t.match(new RegExp(`test\\('${cmd}:`, 'g')) || []).length;
    assert.ok(n >= 2, `${cmd} has ${n} tests`);
  }
  assert.equal(run(['contrast', '#000000', '#ffffff']).ratio, 21);
});

test('questions: at least 30, a third expert, 6 selection', () => {
  const q = read(QS);
  const n = (q.match(/^### Q\d+/gm) || []).length;
  const exp = (q.match(/^### Q\d+ \((expert|selection)\)/gm) || []).length;
  const sel = (q.match(/^### Q\d+ \(selection\)/gm) || []).length;
  assert.ok(n >= 30, `questions ${n}`);
  assert.ok(exp * 3 >= n, `expert ${exp} of ${n}`);
  assert.ok(sel >= 6, `selection ${sel}`);
  assert.ok(q.split('\n').length < 300);
});

test('router item and craft-map lines are in place', () => {
  const skill = read(`${PACK}/SKILL.md`);
  assert.match(skill, /library\/j3\/index\.md/);
  assert.ok(skill.trimEnd().split('\n').length <= 250);
  const map = read('docs/assessment/craft-map/business-kit.md');
  for (const n of ['office-templates', 'image-rules',
    'document-typography']) {
    assert.match(map, new RegExp(`held[^\\n]*\\n?[^\\n]*library/j3/${n}`));
  }
});
