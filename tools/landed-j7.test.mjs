// Checks that unit J7 landed (LEDGER 4gt, 4gw, 4gx): the mark-in-use,
// risk, type and colour frameworks and playbooks, the checks script, the
// questions, the index, the router item and the craft-map lines.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { run, similar, skeleton } from
  '../skills/logo-designer/scripts/mark-checks.mjs';

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const PACK = 'skills/logo-designer';
const LIB = `${PACK}/library/j7`;
const read = (p) => fs.readFileSync(p, 'utf8');
const FRAMEWORKS = ['mockups',
  'naming-and-tagline-lockups', 'trade-mark-search', 'ai-marks',
  'cultural-review', 'custom-typeface', 'colour-meaning',
  'tools-open-vector'];
const PLAYBOOKS = ['playbook-apply-the-mark', 'playbook-screen-the-mark',
  'playbook-set-type-and-colour'];
const ALL = [...FRAMEWORKS, ...PLAYBOOKS, 'index'];
const QS = 'evals/logo-designer/j7-questions.md';

test('every topic has a file in the unit library', () => {
  for (const n of ALL) assert.ok(fs.existsSync(`${LIB}/${n}.md`), n);
});

test('frameworks hold rule, starting point, trap and Choosing', () => {
  for (const n of FRAMEWORKS) {
    const t = read(`${LIB}/${n}.md`);
    assert.match(t, /^## Choosing/m, `${n} Choosing`);
    assert.match(t, /Starting point|starting point/, `${n} starting`);
    assert.match(t, /Trap|Traps/, `${n} trap`);
    assert.match(t, /Rule|rule|method/, `${n} rule`);
    assert.match(t, /Depart|depart/, `${n} when to depart`);
    assert.match(t, /\(4gx\)/, `${n} why not the nearest`);
  }
});

test('playbooks have a gate, an invented example and Choosing', () => {
  for (const n of PLAYBOOKS) {
    const t = read(`${LIB}/${n}.md`);
    assert.match(t, /^## Quality gate$/m, `${n} gate`);
    assert.match(t, /^## Worked example/m, `${n} example`);
    assert.match(t, /\(invented\)/, `${n} invented business`);
    assert.match(t, /^## Choosing$/m, `${n} Choosing`);
  }
});

test('sources S8300 to S8322 are listed and cited', () => {
  const src = read(`${PACK}/sources.md`);
  const text = ALL.map((n) => read(`${LIB}/${n}.md`)).join('\n')
    + read(QS);
  // retired with the sonic logo and signage (5di)
  const gone = [8307, 8308, 8320, 19116];
  for (let i = 8300; i <= 8322; i++) {
    if (gone.includes(i)) continue;
    assert.match(src, new RegExp(`^## S${i}$`, 'm'), `S${i} listed`);
    assert.match(text, new RegExp(`S${i}\\b`), `S${i} cited`);
  }
  assert.match(src, /retrieved: 2026-12-14/);
});

test('runs are stated and paid tools are marked for the owner', () => {
  for (const n of ['custom-typeface',
    'tools-open-vector', 'colour-meaning', 'trade-mark-search']) {
    assert.match(read(`${LIB}/${n}.md`), /Run here/, n);
  }
  assert.match(read(`${LIB}/tools-open-vector.md`), OWN);
  assert.match(read(`${LIB}/custom-typeface.md`), OWN);
  assert.match(read(`${LIB}/index.md`), /What was run here/);
});

test('no file claims clearance or registrability', () => {
  for (const n of ALL) {
    const t = read(`${LIB}/${n}.md`);
    assert.doesNotMatch(t, /\b(is|are) (cleared|registrable)\b/i, n);
  }
  assert.match(read(`${LIB}/trade-mark-search.md`), /not legal advice/i);
});

test('the script is tested twice per command and runs', () => {
  const t = read(`${PACK}/scripts/mark-checks.test.mjs`);
  for (const cmd of ['contrast', 'letter', 'glance', 'similar', 'nice']) {
    const n = (t.match(new RegExp(`test\\('${cmd}:`, 'g')) || []).length;
    assert.ok(n >= 2, `${cmd} has ${n} tests`);
  }
  assert.equal(run(['contrast', '#000000', '#ffffff']).ratio, 21);
  assert.equal(skeleton('ذهب'), 'dhb');
  assert.equal(similar('Qamar', 'قمر').distance, 0);
});

test('at least 30 questions: a third expert, six selection', () => {
  const t = read(QS);
  const all = (t.match(/^### J\d+/gm) || []).length;
  const expert = (t.match(/^### J\d+ \(expert\)/gm) || []).length;
  const sel = (t.match(/^### J\d+ \(selection\)/gm) || []).length;
  assert.ok(all >= 30, `questions ${all}`);
  assert.ok(expert * 3 >= all, `expert ${expert} of ${all}`);
  assert.ok(sel >= 6, `selection ${sel}`);
  assert.ok(t.split('\n').length <= 300);
});

test('index links every file and the router names the index', () => {
  const idx = read(`${LIB}/index.md`);
  for (const n of ALL.filter((x) => x !== 'index')) {
    assert.ok(idx.includes(`(${n}.md)`), `index links ${n}`);
  }
  const skill = read(`${PACK}/SKILL.md`);
  assert.ok(skill.includes('library/j7/index.md'));
  assert.ok(skill.trimEnd().split('\n').length <= 250);
});

test('the craft map marks the J7 topics as held', () => {
  const m = read('docs/assessment/craft-map/logo-designer.md');
  // cut (5di): sonic logos; signage, vehicle and large-format
  assert.doesNotMatch(m,
    /library\/j7\/(sonic-logo|signage-and-livery)\.md/);
  for (const f of ['custom-typeface', 'colour-meaning',
    'cultural-review', 'naming-and-tagline-lockups',
    'mockups', 'trade-mark-search', 'ai-marks', 'tools-open-vector']) {
    assert.ok(m.includes(`library/j7/${f}.md`), f);
  }
});
