// Checks that unit J4 landed (LEDGER 4gt, 4gw, 4gx): owned communities
// and moderator operations in community/library/j4.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { run } from
  '../skills/community/scripts/community-health.mjs';

const PACK = 'skills/community';
const LIB = `${PACK}/library/j4`;
const read = (p) => fs.readFileSync(p, 'utf8');
const FRAMEWORKS = ['account-safety'];
const ALL = [...FRAMEWORKS, 'index'];
const Q = 'evals/community/j4-questions.md';

test('every topic has a file and the index links it', () => {
  const idx = read(`${LIB}/index.md`);
  for (const n of ALL) {
    assert.ok(fs.existsSync(`${LIB}/${n}.md`), n);
    if (n !== 'index') assert.ok(idx.includes(`(${n}.md)`), `index ${n}`);
  }
});

test('frameworks hold rule, start, depart, trap, Choosing, why not', () => {
  for (const n of FRAMEWORKS) {
    const t = read(`${LIB}/${n}.md`);
    assert.match(t, /^## Choosing$/m, `${n} Choosing`);
    assert.match(t, /Starting point/, `${n} starting point`);
    assert.match(t, /Trap/, `${n} trap`);
    assert.match(t, /^Rule:|Rule:/m, `${n} rule`);
    assert.match(t, /depart/i, `${n} depart`);
    assert.match(t, /Why not|why not/, `${n} why not`);
  }
});

test('sources of this unit are listed and cited', () => {
  const src = read(`${PACK}/sources.md`);
  const text = ALL.map((n) => read(`${LIB}/${n}.md`)).join('\n') + read(Q);
  for (const i of [8003, 8005, 8007]) {
    assert.match(src, new RegExp(`^## S${i}$`, 'm'), `S${i} listed`);
    assert.match(text, new RegExp(`S${i}\\b`), `S${i} cited`);
  }
});

test('what was run is stated and unread pages are named', () => {
  const idx = read(`${LIB}/index.md`);
  assert.match(idx, /What was run here/);
  assert.match(idx, /Not read/);
  assert.match(read(`${LIB}/account-safety.md`), /not\s+read/);
});

test('the script has two tests per command and runs', () => {
  const t = read(`${PACK}/scripts/community-health.test.mjs`);
  for (const c of ['health', 'stickiness', 'modload', 'exposure']) {
    const n = (t.match(new RegExp(`test\\('${c}:`, 'g')) || []).length;
    assert.ok(n >= 2, `${c} has ${n}`);
  }
  assert.equal(run(['stickiness', '120', '400']).ratio, 0.3);
  assert.equal(run(['modload', '90', '2', '16']).people, 10);
});

test('30 or more questions, a third expert, 6 selection', () => {
  const t = read(Q);
  const heads = t.match(/^### J\d+ .*$/gm) || [];
  assert.ok(heads.length >= 30, `${heads.length} questions`);
  const expert = (t.match(/^### J\d+ \(expert\)/gm) || []).length;
  const sel = (t.match(/^### J\d+ \(selection\)/gm) || []).length;
  assert.ok(expert * 3 >= heads.length, `expert ${expert}`);
  assert.ok(sel >= 6, `selection ${sel}`);
  assert.ok(t.split('\n').length < 300);
});

test('router item and craft map lines point at the unit', () => {
  assert.match(read(`${PACK}/SKILL.md`), /library\/j4\/index\.md/);
  const map = read('docs/assessment/craft-map/community.md')
    .replace(/\s+/g, ' ');
  for (const t of ['Roles, ranks and member tiers: held (library/j4/',
    'Moderator wellbeing and abuse exposure: held (library/j4/',
    'Community health metrics (activity, retention, contribution): held']) {
    assert.ok(map.includes(t), t);
  }
});
