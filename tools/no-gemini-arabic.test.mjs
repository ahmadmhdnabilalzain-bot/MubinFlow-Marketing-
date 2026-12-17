import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  allowedProblems, callSiteProblems, packCallFileProblems,
  packCallProblems, packFileProblems, packProblems, seatProblems,
  sourceBreaks, sourceProblems,
} from './lib/no-gemini-arabic.mjs';

// LEDGER 4mn: Gemini never touches Arabic. Three guards: the seats of
// org/runtime.json, the source files, and the pack and agent text.
const runtime = () => JSON.parse(fs.readFileSync('org/runtime.json'));
const gate = fs.existsSync('packages/arabic-gate');

test('no Arabic seat is Gemini; the second check is Opus', () => {
  assert.deepEqual(seatProblems(runtime(), gate), []);
});

test('a Gemini Arabic seat fails (planted)', () => {
  const r = runtime();
  r.models['arabic-editor'] = 'gemini-4-neon';
  assert.match(seatProblems(r)[0], /arabic-editor.*must be Claude/);
  const s = { seats: { 'arabic-second': 'gemini-4-neon' } };
  assert.equal(seatProblems(s).length, 3);
  const t = { seats: { 'arabic-second-reviewer': 'claude-sonnet-5-5' } };
  assert.match(seatProblems(t)[0], /not claude-opus-5-5/);
  assert.match(seatProblems({}, true)[0], /no arabic-second seat/);
  const ok = { seats: { 'arabic-second': 'claude-opus-5-5' } };
  assert.deepEqual(seatProblems(ok, true), []);
});

test('no source names Gemini and handles Arabic, but the refusals', () => {
  assert.deepEqual(sourceProblems(), []);
  assert.deepEqual(allowedProblems(), []);
});

test('an Arabic prompt to Gemini in source fails (planted)', () => {
  assert.ok(sourceBreaks('const m = "gemini-4-neon"; ask("مخبز");'));
  assert.ok(sourceBreaks('relay = "mf-gemini-relay"; lang = "ar";'));
  assert.ok(sourceBreaks('geminiRelay(); const arabicGate = 1;'));
  assert.ok(sourceBreaks('generativelanguage ... language: "ar-EG"'));
  assert.ok(!sourceBreaks('const m = "gemini-4-neon"; ask("a loaf");'));
  assert.ok(!sourceBreaks('const lang = "ar"; scribe(lang);'));
});

test('a file listed as refusing must still refuse', () => {
  const root = fs.mkdtempSync('/tmp/nga-');
  fs.writeFileSync(`${root}/a.ts`, 'export const x = 1;');
  fs.writeFileSync(`${root}/b.ts`, 'return refuseArabic("x", p);');
  assert.deepEqual(allowedProblems(root, ['a.ts', 'b.ts']), ['a.ts']);
});

test('no pack or agent says Gemini reads Arabic', () => {
  assert.deepEqual(packFileProblems(), []);
});

test('a pack line that gives Arabic to Gemini fails (planted)', () => {
  const bad = [
    'Gemini reads the Arabic and rates the accent.',
    'A Gemini read-back of each Arabic line in the render.',
    'Gemini transcribes the audio; the Emirati voice is checked.',
    'Send the Arabic copy to Gemini for the second check.',
    'The gulf-reader and Gemini review each Arabic item.',
  ];
  for (const t of bad) assert.equal(packProblems(t).length, 1, t);
  const fine = [
    'Gemini never touches Arabic (LEDGER 4mn).',
    'Claude Opus reads the Arabic; Gemini watches the English film.',
    'The Gemini model page was read on 2026-12-10.',
    'Arabic speech is transcribed by Scribe.',
  ];
  for (const t of fine) assert.deepEqual(packProblems(t), [], t);
});

// LEDGER 4na, 4nb: no source file calls a Gemini text route.
test('every Google call site is a picture, film or speech route', () => {
  assert.deepEqual(callSiteProblems(), []);
});

test('a new Gemini call site fails until it is listed (planted)', () => {
  const root = fs.mkdtempSync('/tmp/nga-');
  fs.mkdirSync(`${root}/packages/x/src`, { recursive: true });
  fs.mkdirSync(`${root}/tools`);
  fs.writeFileSync(`${root}/packages/x/src/a.ts`,
    'await geminiReview(c, i);');
  fs.writeFileSync(`${root}/packages/x/src/b.ts`, 'export const b = 1;');
  assert.deepEqual(callSiteProblems(root, []), ['packages/x/src/a.ts']);
  assert.deepEqual(callSiteProblems(root, ['packages/x/src/a.ts']), []);
});

test('no seat runs Gemini, whoever asks (4na, 4nb)', () => {
  for (const seat of ['creative-director', 'seo-specialist', 'copywriter']) {
    const r = runtime();
    r.models[seat] = 'gemini-4-neon';
    assert.match(seatProblems(r)[0], /every seat is Claude/);
  }
  // Arabic never, as well.
  const a = runtime();
  a.models['arabic-editor'] = 'gemini-4-neon';
  assert.match(seatProblems(a).join(), /arabic-editor.*must be Claude/);
});

test('no pack tells a role to call Gemini for text (4na)', () => {
  assert.deepEqual(packCallFileProblems(), []);
});

test('a pack line that tells a role to call Gemini fails (planted)', () => {
  for (const t of ['Check with Gemini through the relay.',
    'A Gemini read-back of the render.', 'Ask Gemini to watch the film.',
    'The viewer (Gemini) marked it 6.']) {
    assert.equal(packCallProblems(t).length, 1, t);
  }
  assert.deepEqual(packCallProblems('Gemini price: USD 3 per million.'),
    []);
});
