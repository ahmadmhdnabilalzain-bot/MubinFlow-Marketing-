import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  callSiteProblems, doorProblems, doorProblemsOf, packCallFileProblems,
  packCallProblems, packFileProblems, packProblems, seatProblems,
} from './lib/no-gemini-arabic.mjs';
import {
  doorRefusal, geminiFetch, GEMINI_V1BETA, throughDoor,
} from './lib/gemini-door.mjs';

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
  const t = { seats: { 'arabic-second-reviewer': 'claude-sonnet-5-6' } };
  assert.match(seatProblems(t)[0], /not claude-opus-5-6/);
  assert.match(seatProblems({}, true)[0], /no arabic-second seat/);
  const ok = { seats: { 'arabic-second': 'claude-opus-5-6' } };
  assert.deepEqual(seatProblems(ok, true), []);
});

test('every source that reaches a Gemini address uses the door', () => {
  assert.deepEqual(doorProblems(), []);
});

const NEAR = 'const u = "https://mf-gemini-relay.mubinflow.workers.dev/x";\n';

test('a direct relay call fails, by file and line (planted)', () => {
  const direct = `${NEAR}const r = await fetch(u, { method: "POST" });\n`;
  const got = doorProblemsOf(direct, 'tools/new.mjs');
  assert.equal(got.length, 2, got.join('\n'));
  assert.match(got[0], /^tools\/new\.mjs:1: reaches a Gemini address/);
  assert.match(got[1], /^tools\/new\.mjs:2: sends a request/);
  const seam = 'const a = GOOGLE_BASE; await c.http(req);\n';
  assert.equal(doorProblemsOf(seam, 'packages/x/src/a.ts').length, 2);
  const ok = 'import { geminiFetch } from "./lib/gemini-door.mjs";\n'
    + `${NEAR}await geminiFetch(u, { method: "POST" });\n`;
  assert.deepEqual(doorProblemsOf(ok, 'tools/new.mjs'), []);
});

test('a comment that says Gemini refuses Arabic passes, in any file',
  () => {
    const t = '// Gemini refuses Arabic; mf-gemini-relay is the relay.\n'
      + '/* generativelanguage: Arabic is refused (ar-EG too) */\n'
      + 'export const lang = "ar"; const m = "gemini-3.8-flash";\n';
    assert.deepEqual(doorProblemsOf(t, 'tools/anywhere/new.mjs'), []);
    assert.deepEqual(doorProblemsOf(t, 'packages/q/src/new.ts'), []);
  });

test('moving a guarded file passes: there is no list', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'door-'));
  fs.mkdirSync(`${root}/packages/x/src`, { recursive: true });
  fs.mkdirSync(`${root}/tools/deep/er`, { recursive: true });
  const guarded = 'import { geminiFetch } from "./gemini-door.mjs";\n'
    + `${NEAR}await geminiFetch(u, {});\n`;
  for (const f of ['tools/deep/er/moved.mjs', 'packages/x/src/b.ts']) {
    fs.writeFileSync(`${root}/${f}`, guarded.replace('.mjs"', '"'));
  }
  assert.deepEqual(doorProblems(root), []);
  fs.writeFileSync(`${root}/tools/deep/er/bad.mjs`, `${NEAR}fetch(u);\n`);
  assert.equal(doorProblems(root).length, 2);
});

const ar = '\u0645\u062E\u0628\u0632';
const body = (o) => JSON.stringify(o);

test('Arabic letters in a body throw at the door (planted)', () => {
  const init = { body: body({ contents: [{ parts: [{ text: ar }] }] }) };
  assert.throws(() => throughDoor(GEMINI_V1BETA, init),
    /gemini door: no Arabic script/);
  assert.match(doorRefusal({ url: '', body: `plain text ${ar}` }),
    /Arabic script/);
  const escaped = '{"contents":[{"parts":[{"text":"\\u0645"}]}]}';
  assert.throws(() => throughDoor(GEMINI_V1BETA, { body: escaped }),
    /Arabic script/);
});

test('an Arabic language code throws at the door (planted)', () => {
  for (const code of ['ar', 'ar-XX', 'ar-AE', 'ara', 'ARB']) {
    const b = body({ contents: [], speechConfig: { languageCode: code } });
    assert.match(doorRefusal({ url: '', body: b }), /language code/, code);
  }
  const fine = body({ speechConfig: { languageCode: 'en-GB' } });
  assert.equal(doorRefusal({ url: '', body: fine }), null);
});

test('an audio or video task asking for Arabic output throws', () => {
  const ask = (text, extra = {}) => body({ model: 'gemini-x',
    contents: [{ parts: [{ text }] }], ...extra });
  const audio = { generationConfig: { responseModalities: ['AUDIO'] } };
  const film = { response_format: { type: 'video' } };
  for (const e of [audio, film]) {
    assert.match(doorRefusal({ url: '', body: ask('Narrate in Arabic', e) }),
      /audio or video task/);
    assert.match(doorRefusal({ url: '', body: ask('An Emirati voice', e) }),
      /audio or video task/);
    assert.equal(doorRefusal({ url: '',
      body: ask('English only, no Arabic text on screen', e) }), null);
  }
});

test('describing a video may name Arabic text, in English (4or)', () => {
  const b = body({ contents: [{ parts: [{ text: 'Describe this video. '
    + 'Arabic text on screen is named "Arabic text", never copied.' },
    { inline_data: { mime_type: 'video/mp4', data: 'AAAA' } }] }] });
  assert.equal(doorRefusal({ url: `${GEMINI_V1BETA}/models/m:generateContent`,
    body: b }), null);
  assert.doesNotThrow(() => throughDoor(GEMINI_V1BETA, { body: b }));
});

test('geminiFetch refuses before any request leaves (planted)', async () => {
  const real = globalThis.fetch;
  let sent = 0;
  globalThis.fetch = async () => { sent += 1; return new Response('{}'); };
  try {
    await assert.rejects(geminiFetch(`${GEMINI_V1BETA}/interactions`,
      { method: 'POST', body: body({ input: ar }) }), /Arabic script/);
    assert.equal(sent, 0);
  } finally { globalThis.fetch = real; }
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
