// Checks that unit J1 landed (LEDGER 4gt, 4gw, 4gx): the craft
// frameworks, the strategy playbooks, the checks script, the
// questions, the index, the router item and the craft-map lines.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { run } from '../skills/creative-director/scripts/craft-checks.mjs';

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const PACK = 'skills/creative-director';
const LIB = `${PACK}/library/j1`;
const read = (p) => fs.readFileSync(p, 'utf8');
const FRAMEWORKS = ['photo-direction', 'cgi-vfx-direction',
  'motion-direction', 'sonic-direction', 'set-and-suite-practice',
  'packaging-direction', 'retail-environment-direction'];
const PLAYBOOKS = ['insight-mining', 'positioning-and-platform',
  'effectiveness-case', 'brief-a-craft-direction'];
const ALL = [...FRAMEWORKS, ...PLAYBOOKS, 'index'];

test('every topic has a file in the unit library', () => {
  for (const n of ALL) assert.ok(fs.existsSync(`${LIB}/${n}.md`), n);
});

test('frameworks hold rule, starting point, trap and Choosing', () => {
  for (const n of FRAMEWORKS) {
    const t = read(`${LIB}/${n}.md`);
    assert.match(t, /^## Choosing$/m, `${n} Choosing`);
    assert.match(t, /Starting points/, `${n} starting point`);
    assert.match(t, /^## Trap$/m, `${n} trap`);
    assert.match(t, /^## Method/m, `${n} rule`);
    assert.match(t, /^## When to depart$/m, `${n} depart`);
    assert.match(t, /nearest alternative|why not/i, `${n} why not`);
  }
});

test('playbooks have a gate, a Choosing part and a worked example', () => {
  for (const n of PLAYBOOKS) {
    const t = read(`${LIB}/${n}.md`);
    assert.match(t, /^## Quality gate$/m, `${n} gate`);
    assert.match(t, /^## Choosing$/m, `${n} Choosing`);
    assert.match(t, /^## Worked example/m, `${n} example`);
    assert.match(t, /\(invented\)/, `${n} invented business`);
    assert.match(t, /^## Trap$/m, `${n} trap`);
  }
});

test('sources S7700 to S7719 are listed and cited', () => {
  const src = read(`${PACK}/sources.md`);
  const text = ALL.map((n) => read(`${LIB}/${n}.md`)).join('\n')
    + read('evals/creative-director/j1-questions.md');
  for (let i = 7700; i <= 7719; i++) {
    assert.match(src, new RegExp(`^## S${i}$`, 'm'), `S${i} listed`);
    assert.match(text, new RegExp(`S${i}\\b`), `S${i} cited`);
  }
  assert.match(src, /retrieved: 2026-12-14/);
});

test('runs are stated and paid work is marked for the owner', () => {
  for (const n of FRAMEWORKS) {
    assert.match(read(`${LIB}/${n}.md`), /^## Run here$/m, n);
  }
  assert.match(read(`${LIB}/index.md`), /What was run here/);
  assert.match(read(`${LIB}/index.md`), OWN);
  assert.match(read(`${LIB}/cgi-vfx-direction.md`), OWN);
});

test('the script runs and its tests cover each command twice', () => {
  const t = read(`${PACK}/scripts/craft-checks.test.mjs`);
  for (const cmd of ['shotday', 'loudness', 'flash', 'legible', 'romi']) {
    const n = (t.match(new RegExp(`test\\('${cmd}:`, 'g')) || []).length;
    assert.ok(n >= 2, `${cmd} has ${n} tests`);
  }
  assert.equal(run(['shotday', '22', '10']).days, 1);
  assert.equal(run(['romi', '1500', '700', '38000', '--adjust', '40',
    '--margin', '55']).romi, 1.1);
});

test('questions: 30 or more, a third expert, six selection', () => {
  const q = read('evals/creative-director/j1-questions.md');
  assert.ok(q.split('\n').length <= 300);
  const heads = q.match(/^### .+$/gm) || [];
  assert.ok(heads.length >= 30, `${heads.length} questions`);
  const expert = heads.filter((h) => /\(expert\)/.test(h)).length;
  const select = heads.filter((h) => /\(selection\)/.test(h)).length;
  assert.ok(expert >= heads.length / 3 - 1, `${expert} expert`);
  assert.ok(select >= 6, `${select} selection`);
});

test('the index links every file and the router has the item', () => {
  const idx = read(`${LIB}/index.md`);
  for (const n of ALL.filter((x) => x !== 'index')) {
    assert.ok(idx.includes(`](${n}.md)`), `index links ${n}`);
  }
  assert.match(idx, /craft-checks\.mjs/);
  assert.match(idx, /j1-questions\.md/);
  const skill = read(`${PACK}/SKILL.md`);
  assert.ok(skill.trimEnd().split('\n').length <= 250);
  assert.match(skill, /\(library\/j1\/index\.md\)/);
  assert.match(skill, /frameworks\/ad-format-library-2\.md/);
  assert.match(skill, /frameworks\/ad-format-library\.md/);
});

test('the craft map marks the unit topics held', () => {
  const map = read('docs/assessment/craft-map/creative-director.md');
  for (const n of ALL.filter((x) => x !== 'index'
    && x !== 'brief-a-craft-direction')) {
    assert.ok(map.includes(`library/j1/${n}.md`), `map names ${n}`);
  }
  assert.match(map, /Packaging direction: held/);
  assert.match(map, /Motion and animation direction: held/);
});

test('no file claims compliance and lines stay short', () => {
  for (const n of ALL) {
    const t = read(`${LIB}/${n}.md`);
    assert.doesNotMatch(t, /\bcertified by\b|\bcompliant with\b/i, n);
    for (const l of t.split('\n')) assert.ok(l.length <= 80, `${n} line`);
    assert.ok(t.split('\n').length < 300, `${n} length`);
  }
});
