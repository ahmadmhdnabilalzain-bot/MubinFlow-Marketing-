// Checks that unit H4 landed (LEDGER 4gt, 4gw, 4gx): the edit-craft
// frameworks, the seat references, the two playbooks, the checks
// script, the questions, the index, the router item and the map lines.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { run } from '../skills/film-editor/scripts/edit-checks.mjs';

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const PACK = 'skills/film-editor';
const LIB = `${PACK}/library/h4`;
const read = (p) => fs.readFileSync(p, 'utf8');
const FRAMEWORKS = ['montage-and-match', 'multicam-method',
  'bins-and-selects', 'grade-in-the-edit'];
const SEATS = ['resolve-edit-page', 'premiere-and-ae-reference',
  'final-cut-reference'];
const PLAYBOOKS = ['documentary-edit', 'series-edit'];
const ALL = [...FRAMEWORKS, ...SEATS, ...PLAYBOOKS, 'index'];

test('every topic has a file in the unit library', () => {
  for (const n of ALL) assert.ok(fs.existsSync(`${LIB}/${n}.md`), n);
});

test('frameworks and seats end in a Choosing part with a why-not', () => {
  for (const n of [...FRAMEWORKS, ...SEATS, ...PLAYBOOKS]) {
    const t = read(`${LIB}/${n}.md`);
    assert.match(t, /^## Choosing$/m, `${n} Choosing`);
    assert.match(t, /does not fit|do not fit|not a |nearest alternative/i,
      `${n} why not`);
  }
  for (const n of FRAMEWORKS) {
    const t = read(`${LIB}/${n}.md`);
    assert.match(t, /Starting point/, `${n} starting point`);
    assert.match(t, /Trap/, `${n} trap`);
    assert.match(t, /depart/i, `${n} when to depart`);
  }
});

test('playbooks have a gate, a worked example and an invented client', () => {
  for (const n of PLAYBOOKS) {
    const t = read(`${LIB}/${n}.md`);
    assert.match(t, /^## Quality gate$/m, `${n} gate`);
    assert.match(t, /^## Worked example/m, `${n} example`);
    assert.match(t, /\(invented\)/, `${n} invented`);
    assert.match(t, /^## Brief to hand-in$/m, `${n} brief`);
  }
});

test('sources S7100 to S7111 are listed and cited', () => {
  const src = read(`${PACK}/sources.md`);
  const text = ALL.map((n) => read(`${LIB}/${n}.md`)).join('\n')
    + read('evals/film-editor/h4-questions.md');
  for (let i = 7100; i <= 7111; i++) {
    assert.match(src, new RegExp(`^## S${i}$`, 'm'), `S${i} listed`);
    assert.match(text, new RegExp(`S${i}\\b`), `S${i} cited`);
  }
  assert.match(src, /retrieved: 2026-12-14/);
});

test('runs are stated and the unread Adobe pages are admitted', () => {
  const idx = read(`${LIB}/index.md`);
  assert.match(idx, /What was run here/);
  assert.match(idx, /Adobe/);
  assert.match(read(`${LIB}/premiere-and-ae-reference.md`), /refused/);
  assert.match(read(`${LIB}/resolve-edit-page.md`), OWN);
  assert.match(read(`${LIB}/grade-in-the-edit.md`), /Run here/);
});

test('the script has two tests per command and runs', () => {
  const t = read(`${PACK}/scripts/edit-checks.test.mjs`);
  for (const cmd of ['tc', 'frames', 'asl', 'levels', 'sync']) {
    const n = (t.match(new RegExp(`test\\('${cmd}:`, 'g')) || []).length;
    assert.ok(n >= 2, `${cmd} has ${n} tests`);
  }
  assert.equal(run(['tc', '1800', '29.97', '--df']).tc, '00:01:00;02');
  assert.equal(run(['asl', '13', '3', '4.2', '10.6']).asl, 3.25);
});

test('at least 30 questions: a third expert, six selection, keyed', () => {
  const t = read('evals/film-editor/h4-questions.md');
  const q = (t.match(/^### H\d+/gm) || []).length;
  assert.ok(q >= 30, `${q} questions`);
  assert.ok((t.match(/\(expert\)/g) || []).length >= q / 3, 'expert');
  assert.ok((t.match(/\(selection\)/g) || []).length >= 6, 'selection');
  assert.ok(t.split('\n').length <= 300);
});

test('router item, UAE only, British spelling, no claims', () => {
  assert.match(read(`${PACK}/SKILL.md`), /library\/h4\/index\.md/);
  assert.ok(read(`${PACK}/SKILL.md`).trimEnd().split('\n').length <= 250);
  const text = ALL.map((n) => read(`${LIB}/${n}.md`)).join('\n');
  assert.doesNotMatch(text, /\b(color|gray|center|analyze)\b/);
  assert.doesNotMatch(text, /certified|compliant with|approved by/i);
});

test('the craft map marks the unit topics as held with a file', () => {
  const m = read('docs/assessment/craft-map/film-editor.md');
  for (const t of ['T05', 'T06', 'T07', 'T11', 'T17', 'T27', 'T43', 'T45',
    'T52', 'T53', 'T54']) {
    const line = m.split('\n').find((l) => l.startsWith(`- ${t} `));
    assert.match(line, /HELD/, t);
    assert.match(m.slice(m.indexOf(line), m.indexOf(line) + 300),
      /library\/h4\//, `${t} file`);
  }
});
