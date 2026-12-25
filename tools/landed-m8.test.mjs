// Checks that unit M8 landed (LEDGER 4gt, 4gw, 4gx): the colour-grading
// tools and hand-off library, its script, evals, index, router item,
// sources and craft map lines. It checks only this unit's own work.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { checkCube } from '../skills/colour-grading/scripts/lut-check.mjs';

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const PACK = 'skills/colour-grading';
const LIB = path.join(PACK, 'library/m8');
const read = (p) => fs.readFileSync(p, 'utf8');
const lib = (n) => read(path.join(LIB, `${n}.md`));

const REFERENCE = ['resolve-node-tree', 'resolve-studio-colour-tools',
  'fusion-and-fairlight-touchpoints', 'ocio-tools-and-lut-baking',
  'ffmpeg-colour-filters', 'measure-in-code', 'open-colour-tools-stills',
  'grade-round-trip', 'probes-and-profiling', 'alternatives-rejected'];
const OTHER = ['playbook-grade-handoff-and-qc',
  'example-rimal-recut-handoff'];
const ALL = [...REFERENCE, ...OTHER];
const QFILES = ['evals/colour-grading/m8-questions.md',
  'evals/colour-grading/m8-questions-2.md'];
const TOPICS = ['T19', 'T52', 'T53', 'T55', 'T56', 'T58', 'T59', 'T60',
  'T61', 'T63', 'T76'];

test('every file is inside the size and line limits', () => {
  for (const n of [...ALL, 'index']) {
    const lines = lib(n).split('\n');
    assert.ok(lines.length <= 300, `${n} is ${lines.length} lines`);
    assert.ok(lines.every((l) => l.length <= 80), `${n} has a long line`);
  }
});

test('reference files carry the 4gt and 4gx parts', () => {
  for (const n of [...REFERENCE, 'playbook-grade-handoff-and-qc']) {
    const t = lib(n);
    assert.match(t, /^Verified: 2026-12-\d\d$/m, `${n} Verified`);
    assert.match(t, /^## Choosing$/m, `${n} Choosing`);
    assert.match(t, /Trap|Traps/, `${n} trap`);
    assert.match(t, /\b(Not|not) /, `${n} says what does not fit`);
    assert.match(t, /\[(S\d+|judgment|unverified)\]/, `${n} tags`);
  }
});

test('runnable methods say they ran; paid items need the owner', () => {
  for (const n of ['ocio-tools-and-lut-baking', 'ffmpeg-colour-filters',
    'measure-in-code', 'grade-round-trip', 'probes-and-profiling',
    'open-colour-tools-stills', 'resolve-studio-colour-tools']) {
    assert.match(lib(n), /\b(Ran here|ran here|Ran|ran)\b/, n);
  }
  assert.match(lib('resolve-studio-colour-tools'), OWN);
  assert.match(lib('probes-and-profiling'), OWN);
});

test('a playbook and a UAE worked example exist and link', () => {
  assert.match(lib('playbook-grade-handoff-and-qc'), /## Quality gate/);
  assert.match(lib('example-rimal-recut-handoff'), /Rimal Roastery/);
  assert.match(lib('example-rimal-recut-handoff'), /fictional/i);
});

test('the lut-check script runs and has its own test', () => {
  assert.ok(fs.existsSync(path.join(PACK, 'scripts/lut-check.test.mjs')));
  const ok = 'LUT_3D_SIZE 2\n' + [0, 1].flatMap((b) => [0, 1].flatMap(
    (g) => [0, 1].map((r) => `${r} ${g} ${b}`))).join('\n') + '\n';
  assert.equal(checkCube(ok, { expectNeutral: true }).ok, true);
  assert.equal(checkCube('LUT_3D_SIZE 2\n0 0 0\n').ok, false);
});

test('evals hold 30 questions, 6 selection, a third expert', () => {
  const t = QFILES.map(read).join('\n');
  const heads = [...t.matchAll(/^### Q\d+ \((basic|expert|selection)\)/gm)];
  assert.ok(heads.length >= 30, `${heads.length} questions`);
  const n = (k) => heads.filter((h) => h[1] === k).length;
  assert.ok(n('selection') >= 6, 'selection questions');
  assert.ok(n('expert') * 3 >= heads.length, 'a third expert');
  assert.equal((t.match(/^Expected answer:/gm) || []).length,
    heads.length);
  for (const f of QFILES) {
    assert.ok(read(f).split('\n').length <= 300, `${f} over 300 lines`);
  }
});

test('index links every file; router item exists; skill under 250', () => {
  const idx = lib('index');
  for (const n of ALL) assert.ok(idx.includes(`(${n}.md)`), `index ${n}`);
  const skill = read(path.join(PACK, 'SKILL.md'));
  assert.ok(skill.includes('(library/m8/index.md)'), 'Router item');
  assert.ok(skill.trimEnd().split('\n').length <= 250, 'SKILL.md length');
});

test('sources S10700 to S10706 sit in the pack sources file', () => {
  const src = read(path.join(PACK, 'sources.md'));
  for (let i = 10700; i <= 10706; i++) {
    const at = src.indexOf(`## S${i}\n`);
    assert.ok(at >= 0, `S${i}`);
    const block = src.slice(at).split(/\n## S/)[0];
    assert.match(block, /retrieved: 2026-12-/, `S${i} retrieved`);
    assert.match(block, /url: https?:/, `S${i} url`);
  }
});

test('craft map marks each filled topic held with its file', () => {
  const map = read('docs/assessment/craft-map/colour-grading.md');
  for (const t of TOPICS) {
    const re = `^- ${t} .*?(?=\\n- T\\d\\d |\\n\\*\\*|\\n#)`;
    const m = map.match(new RegExp(re, 'ms'));
    assert.ok(m, t);
    assert.match(m[0], /HELD/, `${t} held`);
    assert.match(m[0], /library\/m8\/|scripts\/lut-check/, `${t} file`);
  }
});
