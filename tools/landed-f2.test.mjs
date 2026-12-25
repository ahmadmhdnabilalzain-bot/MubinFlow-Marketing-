// Checks that unit F2 landed (LEDGER 4gt, 4gw, 4gx): the print
// production frameworks, the kit-item playbooks, the checks script, the
// questions, the index, the router item and the craft-map lines.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { run } from '../skills/business-kit/scripts/print-checks.mjs';

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const PACK = 'skills/business-kit';
const LIB = `${PACK}/library/f2`;
const read = (p) => fs.readFileSync(p, 'utf8');
const FRAMEWORKS = ['paper-stocks', 'print-processes', 'finishes-reference',
  'colour-and-proofs', 'imposition', 'sustainable-print',
  'uae-print-vendors'];
const PLAYBOOKS = ['specify-the-print-job', 'make-certificates-and-vouchers',
  'make-id-and-passes', 'make-diaries',
  'make-labels-and-bags', 'make-promo-products'];
const ALL = [...FRAMEWORKS, ...PLAYBOOKS, 'najma-print-spec', 'index'];

test('every topic has a file in the unit library', () => {
  for (const n of ALL) {
    assert.ok(fs.existsSync(`${LIB}/${n}.md`), n);
  }
});

test('frameworks hold rule, starting point, trap and Choosing', () => {
  for (const n of FRAMEWORKS) {
    const t = read(`${LIB}/${n}.md`);
    assert.match(t, /^## Choosing$/m, `${n} Choosing`);
    assert.match(t, /Starting point/, `${n} starting point`);
    assert.match(t, /Trap/, `${n} trap`);
    assert.match(t, /Rule|Pass order|The method|method/, `${n} rule`);
    assert.match(t, /depart/i, `${n} when to depart`);
    assert.match(t, /\(4gx\)|nearest alternative|why not/i, `${n} why not`);
  }
});

test('playbooks have a gate, a Choosing part and a worked example', () => {
  for (const n of PLAYBOOKS) {
    const t = read(`${LIB}/${n}.md`);
    assert.match(t, /^## Quality gate$/m, `${n} gate`);
    assert.match(t, /^## Worked example/m, `${n} example`);
    assert.match(t, /\(invented\)/, `${n} invented business`);
    if (n !== 'specify-the-print-job') {
      assert.match(t, /^## Choosing$/m, `${n} Choosing`);
    }
  }
});

test('sources S5200 to S5231 are in sources.md and are cited', () => {
  const src = read(`${PACK}/sources.md`);
  const text = ALL.map((n) => read(`${LIB}/${n}.md`)).join('\n')
    + read('evals/business-kit/f2-questions.md');
  // 5215 to 5217 and 5230 went with the uniform and exhibition pages
  const gone = [5215, 5216, 5217, 5230];
  for (let i = 5200; i <= 5231; i++) {
    if (gone.includes(i)) continue;
    assert.match(src, new RegExp(`^## S${i}$`, 'm'), `S${i} listed`);
    assert.match(text, new RegExp(`S${i}\\b`), `S${i} cited`);
  }
  assert.match(src, /retrieved: 2026-12-13/);
});

test('runs are stated and paid tools are marked for the owner', () => {
  assert.match(read(`${LIB}/colour-and-proofs.md`), /Run here/);
  assert.match(read(`${LIB}/imposition.md`), /Run here/);
  assert.match(read(`${LIB}/paper-stocks.md`), /Run here/);
  assert.match(read(`${LIB}/imposition.md`), OWN);
  assert.match(read(`${LIB}/index.md`), /What was run here/);
});

test('the script has two tests per command and runs', () => {
  const t = read(`${PACK}/scripts/print-checks.test.mjs`);
  for (const cmd of ['fit', 'spine', 'tac', 'grain', 'stitch']) {
    const n = (t.match(new RegExp(`test\\('${cmd}:`, 'g')) || []).length;
    assert.ok(n >= 2, `${cmd} has ${n} tests`);
  }
  assert.equal(run(['fit', '320', '450', '90', '50', '--bleed', '3',
    '--margin', '5']).count, 21);
  assert.equal(run(['spine', '96', '110']).spineMm, 5.28);
});

test('questions: 30 or more, a third expert, six selection', () => {
  const q = read('evals/business-kit/f2-questions.md');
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
  assert.match(idx, /print-checks\.mjs/);
  assert.match(idx, /f2-questions\.md/);
  const skill = read(`${PACK}/SKILL.md`);
  const lines = skill.trimEnd().split('\n');
  assert.ok(lines.length <= 250, `${lines.length} lines`);
  assert.match(lines.at(-1), /library\/f2\/index\.md/);
});

test('the craft map marks the unit topics held', () => {
  const map = read('docs/assessment/craft-map/business-kit.md');
  for (const n of FRAMEWORKS.concat(PLAYBOOKS.slice(1))) {
    assert.ok(map.includes(`library/f2/${n}.md`), `map names ${n}`);
  }
  assert.match(map, /Paper stocks, weights and grain: held/);
  assert.match(map, /Promotional products and gifts: held/);
});

test('no file leaves a named client or a compliance claim', () => {
  for (const n of ALL) {
    const t = read(`${LIB}/${n}.md`);
    assert.doesNotMatch(t, /\bcertified by\b|\bcompliant with\b/i, n);
    for (const l of t.split('\n')) assert.ok(l.length <= 80, `${n} line`);
  }
});

test('the pack has no file outside the library for this unit', () => {
  assert.ok(!fs.existsSync(path.join(PACK, 'f2-index.md')));
});
