// LEDGER 4nt, w-senior-bar: agents refuse beginner work. Each fault
// is planted in a copy of the text and must be caught.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { seniorBarProblems, aspectProblems, VISUAL_PACKS, ROUTINE,
  ASPECTS } from './lib/senior-bar.mjs';

const real = (p) => (fs.existsSync(p) ? fs.readFileSync(p, 'utf8')
  : undefined);
const without = (path, edit) => (p) => {
  const t = real(p);
  return p === path && t !== undefined ? edit(t) : t;
};

test('the real tree meets the senior bar', () => {
  assert.deepEqual(seniorBarProblems(real), []);
});

test('every visual pack links the routine', () => {
  assert.equal(VISUAL_PACKS.length, 12);
  for (const p of VISUAL_PACKS) {
    const f = `skills/${p}/SKILL.md`;
    const fault = seniorBarProblems(without(f,
      (t) => t.replaceAll('taste/reference-first.md', 'taste/SKILL.md')));
    assert.ok(fault.some((m) => m.includes(f)), `${p}: link not required`);
  }
});

test('the taste pack and routine must link the routine', () => {
  for (const f of ['skills/taste/SKILL.md', 'skills/taste/routine.md']) {
    const fault = seniorBarProblems(without(f,
      (t) => t.replaceAll('reference-first.md', 'x.md')));
    assert.ok(fault.some((m) => m.includes(f)), `${f} not required`);
  }
});

test('a missing beginner tell or a missing file fails', () => {
  const tell = seniorBarProblems(without(ROUTINE,
    (t) => t.replaceAll('Centred everything', 'Centred')));
  assert.ok(tell.some((m) => m.includes('centred everything')));
  const gone = seniorBarProblems(
    (p) => (p === ROUTINE ? undefined : real(p)));
  assert.ok(gone.some((m) => m.includes('is missing')));
});

test('an eval without the old-card refusal or the naming case fails', () => {
  const f = 'evals/quality-reviewer/rubric-senior.md';
  const refuse = seniorBarProblems(without(f,
    (t) => t.replaceAll('refuses', 'passes')));
  assert.ok(refuse.some((m) => m.includes('no refusal')));
  const f2 = 'evals/graphic-designer/rubric-senior.md';
  const name = seniorBarProblems(without(f2, (t) => t
    .replace(/\s+/g, ' ').replaceAll('names the references', 'knows')
    .replaceAll('names every reference', 'knows')));
  assert.ok(name.some((m) => m.includes('name the references')));
  const f3 = 'evals/creative-director/scenarios-senior.md';
  const card = seniorBarProblems(without(f3,
    (t) => t.replaceAll('outlined text buttons', 'buttons')));
  assert.ok(card.some((m) => m.includes('old-card')));
});

test('a missing eval file fails', () => {
  const f = 'evals/business-kit-designer/scenarios-senior.md';
  const fault = seniorBarProblems((p) => (p === f ? undefined : real(p)));
  assert.ok(fault.some((m) => m.includes('business-kit-designer')));
});

test('4nu: every visual pack routes to the aspects and the evidence', () => {
  assert.deepEqual(aspectProblems(real), []);
  for (const a of ASPECTS) {
    const fault = aspectProblems(without(ROUTINE,
      (t) => t.replace(/\s+/g, ' ').replaceAll(a, 'zzz')));
    assert.ok(fault.some((m) => m.includes(a)), `${a} not required`);
  }
  const gone = aspectProblems(without(ROUTINE,
    (t) => t.replaceAll('judge-standards/reference-notes.md', 'x')));
  assert.ok(gone.some((m) => m.includes('reference-notes')));
  for (const p of VISUAL_PACKS) {
    const f = `skills/${p}/SKILL.md`;
    const fault = aspectProblems(without(f,
      (t) => t.replaceAll('taste/reference-first.md', 'taste/SKILL.md')));
    assert.ok(fault.some((m) => m.includes(f)), `${p} route not required`);
  }
});
