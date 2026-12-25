// A film's voice is cast from the live library list, never fixed: the
// rules in code, the pick by the voice seat, the reason written down.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { heldVoices } from './check-order-voices.mjs';
import { voiceWatch } from './lib/voice-watch.mjs';
import { castVoice, voiceFault, wantOf, goingVoices }
  from './lib/voice-cast.mjs';

const NOW = Date.parse('2026-12-24T00:00:00Z');
const DAY = 86_400_000;
const v = (over = {}) => ({ voice_id: 'made-up-1', name: 'Test Voice',
  category: 'professional', language: 'ar', age: 'young', gender: 'female',
  accent: 'gulf', ...over });
const WANT = { language: 'ar', age: 'young', gender: 'female',
  accent: 'gulf' };
const listOf = (...rows) => async () => ({ voices: rows });

test('premade, soon-expiring and unlicensed voices are refused', () => {
  assert.equal(voiceFault(v(), NOW), null);
  assert.match(voiceFault(v({ category: 'premade' }), NOW), /premade/);
  const soon = (NOW + 200 * DAY) / 1000;
  assert.match(voiceFault(v({ disable_at_unix: soon }), NOW), /expires/);
  assert.match(voiceFault(v({ sharing: { disable_at_unix: soon } }), NOW),
    /expires/);
  assert.equal(voiceFault(v({ disable_at_unix:
    (NOW + 400 * DAY) / 1000 }), NOW), null);
  // only a Voice Library voice carries the library's use terms
  assert.match(voiceFault(v({ category: 'cloned' }), NOW), /licence/);
  assert.match(voiceFault(v({ name: 'Cinematic Emirati Narrator' }), NOW),
    /Emirati/);
});

test('the character is read from the prepared list', () => {
  const film = { speaker: { voice: { language: 'ar' } } };
  const list = { cast: [{ role: 'guest' }, { role: 'baker', lead: true,
    age: 'young', gender: 'female', accent: 'gulf' }] };
  assert.deepEqual(wantOf(film, list), WANT);
  assert.throws(() => wantOf(film, { cast: [{ role: 'baker' }] }),
    /age, gender, accent/);
});

test('the seat picks among the allowed voices and says why', async () => {
  const seen = [];
  const got = await castVoice({ want: WANT, now: NOW,
    list: listOf(v({ voice_id: 'p', category: 'premade' }), v(),
      v({ voice_id: 'w', accent: 'egyptian' })),
    pick: async (rows) => { seen.push(...rows.map((r) => r.voice_id));
      return { voice_id: 'made-up-1', reason: 'young Gulf woman' }; } });
  assert.deepEqual(seen, ['made-up-1']);
  assert.deepEqual(got, { voiceId: 'made-up-1', name: 'Test Voice',
    reason: 'young Gulf woman', want: WANT });
});

test('the seat reads every allowed voice (4za)', async () => {
  let seen = 0;
  await castVoice({ want: WANT, now: NOW, list: listOf(...Array(30).fill(0)
    .map((_, i) => v({ voice_id: `m${i}` }))), pick: async (rows) => {
    seen = rows.length;
    return { voice_id: 'm0', reason: 'r' };
  } });
  assert.equal(seen, 30);
});

test('no voice, a pick off the list or no reason is refused', async () => {
  const run = (rows, answer) => castVoice({ want: WANT, now: NOW,
    list: listOf(...rows), pick: async () => answer });
  await assert.rejects(run([v({ category: 'premade' })], {}),
    /no voice in the live list/);
  await assert.rejects(run([v()], { voice_id: 'x', reason: 'r' }),
    /not on the list/);
  await assert.rejects(run([v()], { voice_id: 'made-up-1' }), /no reason/);
});

test('the weekly check names the voices about to go', async () => {
  const soon = (NOW + 30 * DAY) / 1000;
  const got = await goingVoices([
    { order: 'C-0001-J001', voiceId: 'a', name: 'A' },
    { order: 'C-0001-J002', voiceId: 'b', name: 'B' },
    { order: 'C-0001-J003', voiceId: 'c', name: 'C' },
    { order: 'C-0001-J004', voiceId: 'd', name: 'D' }], { now: NOW,
    look: async (x) => ({ a: v({ sharing: { disable_at_unix: soon } }),
      b: v(), c: null, d: v({ category: 'premade' }) })[x.voiceId] });
  assert.deepEqual(got.map((x) => [x.order, x.why]), [
    ['C-0001-J001', 'expires 2027-01-23'],
    ['C-0001-J003', 'gone from the account and the library'],
    ['C-0001-J004', 'a premade voice is being withdrawn']]);
});

test('the check finds the casts filed in the job folders', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'voices-'));
  const job = path.join(root, 'clients', 'C-0001', 'jobs',
    'C-0001-J001-social', 'work');
  fs.mkdirSync(job, { recursive: true });
  fs.writeFileSync(path.join(job, 'reel-voice-cast.json'),
    '{ "voiceId": "made-up-1", "name": "Test Voice" }');
  assert.deepEqual(heldVoices(root), [{ order: 'C-0001-J001-social',
    voiceId: 'made-up-1', name: 'Test Voice' }]);
  fs.rmSync(root, { recursive: true, force: true });
});

test('the scheduled check is off without the key, else names', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'voices-'));
  const job = path.join(root, 'clients', 'C-0001', 'jobs',
    'C-0001-J001-social');
  fs.mkdirSync(job, { recursive: true });
  fs.writeFileSync(path.join(job, 'reel-voice-cast.json'),
    '{ "voiceId": "made-up-1", "name": "Test Voice" }');
  const off = await voiceWatch({ root, env: {} })('C-0001');
  assert.equal(off.code, 'not-connected');
  const env = { ELEVENLABS_API_KEY: 'stand-in' };
  const bad = await voiceWatch({ root, env, look: async () => null })(
    'C-0001');
  assert.match(bad.message, /C-0001-J001-social Test Voice .*gone/);
  const fine = await voiceWatch({ root, env, look: async () => v() })(
    'C-0001');
  assert.equal(fine.ok, true);
  fs.rmSync(root, { recursive: true, force: true });
});
