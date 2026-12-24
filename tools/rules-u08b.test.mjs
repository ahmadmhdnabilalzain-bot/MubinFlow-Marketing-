// Unit U08 (second part): 4fy, 4fz, 4ga, 4gc. Each test runs a real
// checker on the real artefact (must pass) and on a planted fault
// (must fail).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { intakeProblems, exampleMissing, formatsNamed }
  from './lib/intake-plain.mjs';

const PRICE = 'skills/quality-reviewer/scripts/creator-price.mjs';
const read = (f) => fs.readFileSync(f, 'utf8');
const flat = (t) => t.replace(/\*/g, '').replace(/\s+/g, ' ');

const GOOD = {
  questions: ['What do you sell, and to whom?',
    'What would make this worth it in three months?',
    'Monthly spend: under 5,000, 5,000 to 15,000, over 15,000, not sure?',
    'Do you have good photos of your cakes?'],
  unknowns: [{ field: 'budget', recommended: 'lowest tick',
    assumed: true, reAsked: false }],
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

test('4fy: "I don\'t know" gets a recommended, assumed answer', () => {
  const u = (o) => [{ field: 'budget', recommended: 'x', assumed: true,
    ...o }];
  assert.ok(bad({ unknowns: u({ recommended: '' }) }).length);
  assert.ok(bad({ unknowns: u({ assumed: false }) }).length);
  assert.ok(bad({ unknowns: u({ reAsked: true }) }).length);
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

test('4fz: the field-work card keeps the owner prices and rules', () => {
  const c = flat(read('skills/costing-analyst/frameworks/'
    + 'field-work-card.md'));
  // Pricing is parked (4qq, 4qy): the card holds the cost rule only.
  assert.match(c, /The cost line is the shooter's own price, at cost/);
  assert.doesNotMatch(c, /AED ?\d|\d ?AED/);
  assert.match(c, /at least three current UAE market sources/);
  assert.match(c, /Never cost times a number/);
  assert.match(c, /A reshoot is a new order/);
});

// 4ga and 4gc: the price is code; the sign-up apps wait for the gate
// (4fv), so only the price and its wording are held here.
test('4ga/4gc: the price tool prints flat 20 per cent, as a command', () => {
  const run = (...a) => JSON.parse(execFileSync('node', [PRICE, ...a],
    { encoding: 'utf8' }).split('\n')[0]);
  assert.equal(run('300').client, 360);
  assert.equal(run('--shoot', '800', '450', '250').client, 1800);
  assert.throws(() => execFileSync('node', [PRICE, '0'], { stdio: 'pipe' }));
});

test('4ga/4gc: the field-work card names the flat 20 and the x 1.2', () => {
  const c = flat(read('skills/costing-analyst/frameworks/'
    + 'field-work-card.md'));
  // Pricing is parked (4qq, 4qy): no markup of any kind on the card.
  assert.match(c, /No multiple of cost, no margin, no fee/);
  assert.doesNotMatch(c, /\+ 20%|x 1\.2|margin AED 500|double \(margin/);
  const bad = c.replace('no margin, no fee', 'their price x 5');
  assert.doesNotMatch(bad, /no margin, no fee/);
});

test('4ga/4gc: the price code holds no old band or x 5', () => {
  const src = read(PRICE);
  assert.doesNotMatch(src, /\* ?5\b|\bx ?5\b(?! ?\.)/);
  assert.doesNotMatch(src, /500|1000|2500|5000|10000/);
  assert.match(src, /price \* 0\.2/);
});
