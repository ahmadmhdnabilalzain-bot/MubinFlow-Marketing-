// Proves the reference-film edit study and the pack steps landed, linked.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const squash = (s) => s.replace(/\s+/g, ' ');
const STUDY = 'docs/benchmarks/higgsfield/reference-the-fall-edit.md';

function has(rel, phrase) {
  assert.ok(squash(read(rel)).includes(phrase),
    `${rel} is missing: "${phrase}"`);
}

test('the study lists all nine shots and eight cut times', () => {
  const s = read(STUDY);
  for (const t of ['0:06.917', '0:10.833', '0:14.750', '0:20.625',
    '0:25.792', '0:31.667', '0:37.333', '0:40.792']) {
    assert.ok(s.includes(t), `study lacks cut ${t}`);
  }
  for (let n = 1; n <= 9; n += 1) {
    assert.ok(new RegExp(`^\\| ${n} \\| `, 'm').test(s), `no row ${n}`);
  }
  for (const w of ['## Rhythm', '## Scale', 'continuity is carried',
    'How the sound drives the cut', 'ebur128', 'silencedetect']) {
    assert.ok(s.includes(w), `study lacks "${w}"`);
  }
});

test('the editor pack has the rules, playbook and example, linked', () => {
  const rules = 'skills/film-editor/frameworks/action-cut-rules.md';
  for (const h of ['## 1. Cut on action', '## 2. Cut in an obscuring',
    '## 3. Carry a particle', '## 4. Alternate far and near',
    '## 5. A hit that outruns', '## 6. The held empty frame']) {
    has(rules, h);
  }
  const words = ['Rule:', 'In the reference:', '4gx', 'Depart when',
    'Trap:'];
  for (const w of words) {
    has(rules, w);
  }
  has('skills/film-editor/playbooks/cut-an-action-sequence.md',
    '../frameworks/action-cut-rules.md');
  has('skills/film-editor/playbooks/cut-a-trailer.md',
    'cut-an-action-sequence.md');
  has('skills/film-editor/frameworks/trailer-structure.md',
    'action-cut-rules.md');
  has('skills/film-editor/examples/reference-the-fall-cut.md',
    'reference-the-fall-edit.md');
  const router = read('skills/film-editor/SKILL.md');
  for (const f of ['playbooks/cut-an-action-sequence.md',
    'frameworks/action-cut-rules.md', 'examples/reference-the-fall-cut.md']) {
    assert.ok(router.includes(f), `film-editor Router lacks ${f}`);
  }
  assert.ok(router.trimEnd().split('\n').length <= 250,
    'SKILL.md over 250 lines');
});

test('producer and generation packs carry the method, linked', () => {
  const prod = 'skills/film-producer/playbooks/'
    + 'plan-a-multi-shot-action-film.md';
  has(prod, 'What each shot gives the editor');
  has(prod, 'cut-an-action-sequence');
  has('skills/film-producer/SKILL.md', 'plan-a-multi-shot-action-film.md');
  const gen = 'skills/generation-specialist/frameworks/'
    + 'cut-cues-and-carry-over.md';
  has(gen, 'sample-patterns.md');
  has(gen, 'Cut on that lift.');
  has('skills/generation-specialist/SKILL.md', 'cut-cues-and-carry-over.md');
  has('skills/generation-specialist/frameworks/sample-patterns.md',
    'cut-cues-and-carry-over.md');
  assert.ok(read('skills/generation-specialist/SKILL.md')
    .trimEnd().split('\n').length <= 250, 'generation SKILL.md over 250 lines');
  assert.ok(read('skills/film-producer/SKILL.md')
    .trimEnd().split('\n').length <= 250, 'producer SKILL.md over 250 lines');
});

test('the best other rows add methods with their row ids', () => {
  for (const id of ['OT03', 'OT01', 'OT06', 'F04', 'F02', 'CI15']) {
    assert.ok(read(STUDY).includes(id), `study lacks row ${id}`);
  }
});
