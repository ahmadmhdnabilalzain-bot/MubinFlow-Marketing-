// Checks that unit J6 landed (LEDGER 4gt, 4gw, 4gx): concept depth,
// strategy for designers and responsive systems for the logo designer.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { run } from '../skills/logo-designer/scripts/logo-checks.mjs';

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const PACK = 'skills/logo-designer';
const LIB = `${PACK}/library/j6`;
const read = (p) => fs.readFileSync(p, 'utf8');
const FRAMEWORKS = ['semiotics', 'mark-types', 'sketching-method', 'mascots',
  'brand-elements', 'case-studies', 'positioning-for-designers',
  'refresh-or-replace', 'co-brand-marks', 'fees', 'responsive-families',
  'variants-by-background'];
const PLAYBOOKS = ['choose-and-sketch-routes', 'build-a-responsive-family',
  'run-a-refresh-audit'];
const ALL = [...FRAMEWORKS, ...PLAYBOOKS, 'index'];

test('every topic has a file in the unit library', () => {
  for (const n of ALL) assert.ok(fs.existsSync(`${LIB}/${n}.md`), n);
});

test('frameworks hold rule, starting point, trap and Choosing', () => {
  for (const n of FRAMEWORKS) {
    const t = read(`${LIB}/${n}.md`);
    assert.match(t, /^## Choosing$/m, `${n} Choosing`);
    assert.match(t, /Starting point/, `${n} starting point`);
    assert.match(t, /^## Trap$/m, `${n} trap`);
    assert.match(t, /^## Rule$|Rule of choice/m, `${n} rule`);
    assert.match(t, /^## When to depart$/m, `${n} depart`);
    assert.match(t, /Why not|why not|Nearest alternative|nearest alternative/,
      `${n} why not`);
    assert.match(t, /^## Worked example \(invented\)$/m, `${n} example`);
  }
});

test('playbooks have a gate, a Choosing part and an invented example', () => {
  for (const n of PLAYBOOKS) {
    const t = read(`${LIB}/${n}.md`);
    assert.match(t, /^## Quality gate$/m, `${n} gate`);
    assert.match(t, /^## Choosing$/m, `${n} Choosing`);
    assert.match(t, /^## Worked example \(invented\)$/m, `${n} example`);
  }
});

test('sources S8200 to S8220 (less three) are listed and cited', () => {
  const src = read(`${PACK}/sources.md`);
  const text = ALL.map((n) => read(`${LIB}/${n}.md`)).join('\n')
    + read('evals/logo-designer/j6-questions.md');
  // S8216 and S8217 (value pricing, VAT) left with the price content (R2);
  // S8203 (Android icon layers) left with the app store icons
  for (let i = 8200; i <= 8220; i++) {
    if ([8203, 8216, 8217].includes(i)) continue;
    assert.match(src, new RegExp(`^## S${i}$`, 'm'), `S${i} listed`);
    assert.match(text, new RegExp(`S${i}\\b`), `S${i} cited`);
  }
  assert.match(src, /retrieved: 2026-12-14/);
});

test('runs are stated and paid tools are marked for the owner', () => {
  assert.match(read(`${LIB}/variants-by-background.md`), /Run here/);
  assert.match(read(`${LIB}/sketching-method.md`), /Not run/);
  const idx = read(`${LIB}/index.md`);
  assert.match(idx, /What was run here/);
  assert.match(idx, OWN);
});

test('the script has two tests per command and runs', () => {
  const t = read(`${PACK}/scripts/logo-checks.test.mjs`);
  for (const cmd of ['ladder', 'contrast']) {
    const n = (t.match(new RegExp(`test\\('${cmd}:`, 'g')) || []).length;
    assert.ok(n >= 2, `${cmd} has ${n} tests`);
  }
  assert.equal(run(['ladder', '24']).form, 'optical-small');
  assert.equal(run(['contrast', '#000000', '#ffffff']).ratio, 21);
});

test('questions: 30 or more, a third expert, six selection', () => {
  const q = read('evals/logo-designer/j6-questions.md');
  assert.ok(q.split('\n').length <= 300);
  const heads = q.match(/^### .+$/gm) || [];
  assert.ok(heads.length >= 30, `${heads.length} questions`);
  const expert = heads.filter((h) => /\(expert\)/.test(h)).length;
  const select = heads.filter((h) => /\(selection\)/.test(h)).length;
  assert.ok(expert >= heads.length / 3 - 1, `${expert} expert`);
  assert.ok(select >= 6, `${select} selection`);
});

test('the index links every file and the router ends with it', () => {
  const idx = read(`${LIB}/index.md`);
  for (const n of ALL.filter((x) => x !== 'index')) {
    assert.ok(idx.includes(`](${n}.md)`), `index links ${n}`);
  }
  assert.match(idx, /logo-checks\.mjs/);
  assert.match(idx, /j6-questions\.md/);
  const lines = read(`${PACK}/SKILL.md`).trimEnd().split('\n');
  assert.ok(lines.length <= 250, `${lines.length} lines`);
  assert.ok(lines.some((l) => /library\/j6\/index\.md/.test(l)));
});

test('the craft map marks the unit topics held', () => {
  const map = read('docs/assessment/craft-map/logo-designer.md');
  for (const n of FRAMEWORKS) {
    assert.ok(map.includes(`library/j6/${n}.md`), `map names ${n}`);
  }
  assert.match(map, /Semiotics, symbolism and metaphor: held/);
});

test('no file has a compliance claim or a long line', () => {
  for (const n of ALL) {
    const t = read(`${LIB}/${n}.md`);
    assert.doesNotMatch(t, /\bcertified by\b|\bcompliant with\b/i, n);
    for (const l of t.split('\n')) assert.ok(l.length <= 80, `${n} line`);
  }
});
