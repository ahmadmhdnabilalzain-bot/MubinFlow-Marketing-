// Every deliverable has one rubric of its own kind.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { build, OUT } from './lib/deliverable-rubrics.mjs';
import { marketingMovesOf } from
  '../packages/engine/src/marketing/lifecycle-moves.ts';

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

// Lead, Unit B: nothing reaches a client or the public unreviewed.
test('every client-facing artifact has a reviewer and a rubric', () => {
  const { clientFacing } = json('org/deliverable-rubrics.json');
  const bad = clientFacing.filter((id) => {
    const a = artifacts.find((x) => x.id === id);
    const reviewed = a?.signOff || a?.reviewers?.length
      || a?.settledBy === 'client-pick';
    return !reviewed
      || !Object.values(kinds).some((k) => k.artifacts.includes(id));
  });
  assert.deepEqual(bad, []);
});

test('a draft with reviewers and no signer asks them before it goes', () => {
  const { clientFacing } = json('org/deliverable-rubrics.json');
  const unsigned = artifacts.filter((a) => clientFacing.includes(a.id)
    && !a.signOff && a.reviewers?.length);
  assert.ok(unsigned.length >= 3, `${unsigned.length}`);
  for (const a of unsigned) {
    const doc = { artifact: a.id, status: 'draft', version: 1,
      carriesArabic: true, reviewedBy: [] };
    const asked = marketingMovesOf(doc, { today: '2026-12-24',
      client: 'c', level: 1, major: false });
    assert.deepEqual(asked.filter((s) => s.kind !== 'review'), [], a.id);
    for (const by of a.reviewers.filter((r) => r !== a.producer)) {
      assert.ok(asked.some((s) => s.by === by), `${a.id}: ${by}`);
    }
  }
});

// A signer on a proposal or a client update would change how it is sent,
// so those three have reviewers only until the lead rules.
test('the named items have a reviewer, and four a signer too', () => {
  const seven = ['social-report', 'performance-report', 'client-update',
    'service-update', 'engagement-log', 'proposal', 'proposal-draft'];
  const reviewed = artifacts.filter((a) => seven.includes(a.id)
    && a.reviewers?.length);
  assert.equal(reviewed.length, seven.length);
  const signed = reviewed.filter((a) => a.signOff
    && a.signOff !== a.producer);
  assert.equal(signed.length, 4);
});

test('every gate a rubric points at is a real file', () => {
  const gates = Object.values(kinds).map((k) => k.gate).filter(Boolean);
  const file = (g) => g.includes('/') ? g
    : `packages/marketing/src/marketing/services/${g}.ts`;
  assert.deepEqual(gates.filter((g) => !fs.existsSync(file(g))), []);
});
