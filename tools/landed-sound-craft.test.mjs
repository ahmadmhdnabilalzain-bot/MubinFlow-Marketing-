// Proves unit H2 (sound craft depth) landed and stays landed.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { tailAtNext } from
  '../skills/sound-design/scripts/mix-space.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const PACK = path.join(ROOT, 'skills/sound-design');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const pack = (p) => read(`skills/sound-design/${p}`);

const PLAYBOOKS = ['adr-session', 'dialogue-premix',
  'spectral-repair-and-restoration',
  'podcast-and-audiobook-chain', 'field-recording', 'chant-and-singing']
  .map((n) => `library/sound-craft/${n}.md`)
  .concat(['library/hearing-accessibility/audio-description.md']);
const FRAMEWORKS = ['hearing-masking-and-phase', 'mix-space-and-buses',
  'mastering-chain', 'plugin-chains', 'audio-open-tools',
  'daw-handover-reference', 'stem-separation-and-alignment',
  'synthesis-and-sample-sources', 'music-sources', 'uae-rights-tariffs',
  'atmos-binaural-and-downmix', 'cinema-calibration', 'file-metadata']
  .map((n) => `library/sound-craft/${n}.md`);
const ALL = [...PLAYBOOKS, ...FRAMEWORKS];

test('1: every topic file exists, dated, with a Choosing part', () => {
  for (const f of ALL) {
    const t = pack(f);
    assert.match(t, /Verified: 2026-12-1\d/, `${f} lacks Verified`);
    assert.match(t, /^## Choosing/m, `${f} lacks a Choosing part`);
    assert.match(t, /\[S69\d\d\]|\[judgment\]/, `${f} cites nothing`);
  }
});

test('2: each playbook has a gate and a worked example', () => {
  for (const f of PLAYBOOKS) {
    const t = pack(f);
    assert.match(t, /^## Worked example/m, `${f} lacks a worked example`);
    assert.match(t, /\b[Gg]ate:/, `${f} lacks a quality gate`);
  }
  for (const f of FRAMEWORKS) {
    assert.match(pack(f), /\b[Gg]ate:/, `${f} lacks a gate`);
  }
});

test('3: sources use the fresh S69xx range and are all cited', () => {
  const src = pack('sources.md');
  const ids = [...src.matchAll(/^## (S69\d\d)$/gm)].map((m) => m[1]);
  assert.ok(ids.length >= 40, 'expected 40 or more new sources');
  const body = ALL.map(pack).join('\n');
  for (const id of ids) assert.ok(body.includes(`[${id}]`), `${id} unused`);
});

test('4: the script and its test exist and agree', () => {
  assert.ok(fs.existsSync(path.join(PACK, 'scripts/mix-space.mjs')));
  const t = pack('scripts/mix-space.test.mjs');
  assert.equal((t.match(/^test\(/gm) ?? []).length, 2);
  assert.deepEqual(tailAtNext(0.5, 0.4, -20, 0.02),
    { level: -65.6, fits: true });
  assert.match(pack('library/sound-craft/mix-space-and-buses.md'),
    /scripts\/mix-space\.mjs/);
});

test('5: 30+ keyed questions, a third expert, 6+ selection', () => {
  const dir = path.join(ROOT, 'evals/sound-design');
  const files = fs.readdirSync(dir).filter((f) =>
    f === 'questions.md'
      || f.startsWith('sound-craft-questions'));
  let n = 0; let expert = 0; let sel = 0;
  for (const f of files) {
    const t = fs.readFileSync(path.join(dir, f), 'utf8');
    assert.ok(t.split('\n').length <= 300, `${f} over 300 lines`);
    for (const b of t.split(/^### /m).slice(1)) {
      n += 1;
      assert.match(b, /Expected:/, 'a question has no key');
      assert.match(b, /File: /, 'a question names no file');
      if (/^Q\d+ \(expert\)/.test(b)) expert += 1;
      if (/^Q\d+ \(selection\)/.test(b)) sel += 1;
    }
  }
  assert.ok(n >= 30, `only ${n} questions`);
  assert.ok(expert * 3 >= n, `expert ${expert} of ${n}`);
  assert.ok(sel >= 6, `only ${sel} selection questions`);
});

test('6: the index links every file; one Router item holds it', () => {
  const idx = pack('library/sound-craft/index.md');
  for (const f of ALL) {
    const b = path.basename(f);
    const link = f.includes('sound-craft/') ? `(${b})`
      : `(../hearing-accessibility/${b})`;
    assert.ok(idx.includes(link), `index lacks ${b}`);
  }
  const skill = pack('SKILL.md');
  assert.ok(skill.split('\n').length <= 250);
  const hits = skill.match(/library\/sound-craft\/index\.md/g) ?? [];
  assert.equal(hits.length, 1);
});

test('7: the craft map marks the filled topics held', () => {
  const m = read('docs/assessment/craft-map/sound-design.md');
  for (const t of ['T01', 'T03', 'T05', 'T18', 'T19', 'T21', 'T22',
    'T23', 'T31', 'T32', 'T39', 'T44', 'T45', 'T48', 'T49', 'T53',
    'T54', 'T55', 'T58', 'T59', 'T64', 'T65', 'T66', 'T67', 'T68',
    'T69', 'T70', 'T72']) {
    const line = m.split('\n').find((l) => l.startsWith(`- ${t} `));
    assert.ok(line, `${t} missing`);
    assert.match(line, /: HELD\./, `${t} not marked held`);
  }
});
