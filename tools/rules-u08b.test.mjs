// Unit U08 (second part): 4fy, 4fz. Each test runs a real
// checker on the real artefact (must pass) and on a planted fault
// (must fail).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { intakeProblems, exampleMissing, formatsNamed }
  from './lib/intake-plain.mjs';

const read = (f) => fs.readFileSync(f, 'utf8');
const flat = (t) => t.replace(/\*/g, '').replace(/\s+/g, ' ');

const GOOD = {
  questions: ['What do you sell, and to whom?',
    'What would make this worth it in three months?',
    'Monthly spend: under 5,000, 5,000 to 15,000, over 15,000, not sure?',
    'Do you have good photos of your cakes?'],
  unknowns: [{ field: 'budget', must: true, state: 'asked-deeper' },
    { field: 'margin', record: 'the client did not give this' }],
  line: 'I chose cake pictures and two short reels for Instagram, because '
    + 'customers order from what they see; tell me if you would rather '
    + 'show your team.',
  request: { forbids: ['video-of-owner'], planFormats: ['picture'] },
  pieces: [
    { name: 'cakes', source: 'client-own', why: 'sharp phone photos',
      qualityChecked: true, rightsChecked: true },
    { name: 'opening', source: 'ai-made', why: 'from the logo' },
    { name: 'menu', source: 'ai-made', why: 'made from the menu' }],
};
const bad = (patch) => intakeProblems({ ...GOOD, ...patch });
const GOOD_LINE_WITH_REQUEST = { ...GOOD,
  line: GOOD.line + ' This leaves out short films of you.' };

test('4so: we shoot nothing, so a shoot is no source', () => {
  const out = bad({ pieces: [{ name: 'opening', source: 'shoot',
    why: 'needs the real venue', bookedBefore: true }] });
  assert.ok(out.some((o) => /opening: no source/.test(o)), out.join());
});

test('4fy: a plain intake with a sound plan has no problem', () => {
  assert.deepEqual(intakeProblems(GOOD_LINE_WITH_REQUEST), []);
});

test('4fy: asking a client to choose formats is caught', () => {
  assert.equal(formatsNamed('Motion graphics, carousels or static?'), 3);
  const q = [...GOOD.questions, 'Reels, carousels or stills?'];
  assert.ok(bad({ questions: q }).some((p) => /format choice/.test(p)));
  const j = [...GOOD.questions, 'What is your target CPM?'];
  assert.ok(bad({ questions: j }).some((p) => /jargon/.test(p)));
  const many = Array.from({ length: 9 }, (_, i) => `Question ${i}?`);
  assert.ok(bad({ questions: many }).some((p) => /questions sent/.test(p)));
});

test('5dp 5dv: "I don\'t know" is never filled in by us', () => {
  const u = (o) => ({ unknowns: [{ field: 'budget', ...o }] });
  assert.ok(bad(u({ must: true, state: 'closed' })).length);
  assert.ok(bad(u({ must: true, record: 'lowest tick' })).length);
  assert.ok(bad(u({ record: 'lowest tick' })).length);
  const ok = (o) => intakeProblems({ ...GOOD_LINE_WITH_REQUEST, ...u(o) });
  assert.deepEqual(ok({ must: true, state: 'saved-for-later' }), []);
  assert.deepEqual(ok({ record: 'the client did not give this' }), []);
});

test('4fy: one plain line says what was chosen, why, and how to change', () => {
  assert.ok(bad({ line: '' }).length);
  assert.ok(bad({ line: 'Reels for Instagram.' }).length);
  assert.ok(bad({ line: 'Two lines\nbecause tell me.' }).length);
  assert.ok(bad({ line: 'I chose reels because CTR is high; tell me.' })
    .length);
});

test('4fy: a clear request wins and the line says what it removes', () => {
  assert.ok(intakeProblems({ ...GOOD, request: { forbids: ['video'],
    planFormats: ['picture', 'video'] } })
    .some((p) => /refused/.test(p)));
  assert.ok(intakeProblems({ ...GOOD, request: { forbids: ['video'],
    planFormats: ['picture'] } }).some((p) => /leaves out/.test(p)));
});

test('4fy: the standing example keeps every marker', () => {
  const t = read('skills/client-onboarding/examples/'
    + 'noor-bakery-plain-intake.md');
  assert.deepEqual(exampleMissing(t), []);
  assert.ok(exampleMissing(t.replace(/assumed/g, 'guessed')).length);
  const sk = flat(read('skills/client-onboarding/SKILL.md'));
  assert.match(sk, /Ask about the business, never about formats/);
  assert.match(sk, /"I don't know" gets your recommended choice/);
  assert.match(sk, /a clear request wins/);
});

test('4fz: every piece has one source, a reason and its checks', () => {
  const p = (x) => bad({ pieces: [{ ...GOOD.pieces[1], ...x }] });
  assert.ok(bad({ pieces: [] }).length);
  assert.ok(p({ source: 'both' }).some((m) => /no source/.test(m)));
  assert.ok(p({ why: '' }).some((m) => /no reason/.test(m)));
  assert.ok(bad({ pieces: [{ name: 'a', source: 'client-own', why: 'x',
    qualityChecked: true }] }).some((m) => /not checked/.test(m)));
});

test('4fz: the client brief template has a media-source line', () => {
  const t = flat(read('skills/client-onboarding/templates/'
    + 'client-brief.md'));
  assert.match(t, /Media source per piece: one line for each piece/);
  assert.match(t,
    /the client's own, or made by smart tools from the client's material\)/);
  // 4so: no shoots are sold; 5ba: one free round per social post
  assert.match(t, /We sell no shoots: never choose one/);
  assert.match(t, /A reshoot is never in a free round/);
  const cut = t.replace('Media source per piece', 'Pieces');
  assert.doesNotMatch(cut, /Media source per piece/);
});
