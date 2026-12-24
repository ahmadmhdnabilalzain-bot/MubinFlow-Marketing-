// Every deliverable has one rubric of its own kind.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { build, OUT } from './lib/deliverable-rubrics.mjs';

const json = (f) => JSON.parse(fs.readFileSync(
  new URL(`../${f}`, import.meta.url), 'utf8'));
const { kinds, internal } = json('org/deliverable-rubrics.json');
const { artifacts } = json('org/artifacts.json');

test('every artifact has exactly one rubric or is internal', () => {
  const named = [...Object.values(kinds).flatMap((k) => k.artifacts),
    ...internal].sort();
  assert.deepEqual(named, artifacts.map((a) => a.id).sort());
});

test('each rubric weighs 100, or is one the rubric file carries', () => {
  const cd = json('org/cd-rubric.json').kinds;
  assert.equal(Object.keys(kinds).filter((k) => !kinds[k].cdRubric).length,
    13);
  for (const [id, kind] of Object.entries(kinds)) {
    if (kind.cdRubric) {
      for (const k of kind.cdRubric) assert.ok(cd[k], `${id}: ${k}`);
      continue;
    }
    const total = kind.aspects.reduce((sum, [weight]) => sum + weight, 0);
    assert.equal(total, 100, id);
  }
});

test('a brand deck is never judged by a website rubric', () => {
  assert.ok(kinds['brand-deck'].artifacts.includes('brand-guidelines'));
  assert.equal(kinds['brand-deck'].cdRubric, undefined);
});

test('the reviewers\' page is current and the pack links it', () => {
  assert.equal(fs.readFileSync(OUT, 'utf8'), build('.'));
  const skill = fs.readFileSync('skills/quality-reviewer/SKILL.md', 'utf8');
  assert.ok(skill.includes('frameworks/rubric-by-deliverable.md'));
});
