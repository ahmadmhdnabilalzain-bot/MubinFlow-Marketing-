import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  inputProblems, MAX_AUDIO_BYTES, SCRIBE_ENDPOINT, SCRIBE_SCHEMA,
  scribeInput, scribeOutput, scribeRun,
} from './lib/fal-scribe.mjs';
import { readScribe } from './lib/motion-voice.mjs';

// Part 2 of w-arabic-fix: Arabic speech-to-text through fal (Scribe v2),
// typed by a snapshot of fal's own schema.
const example = () => {
  const j = JSON.parse(fs.readFileSync(
    'tools/fixtures/fal-scribe-v2-example.json', 'utf8'));
  delete j.note;
  j.text = j.words.map((w) => w.text).join('');
  return j;
};
const SOUND = new Uint8Array([1, 2, 3, 4]);

test('the snapshot names the endpoint and the schema parts used', () => {
  assert.equal(SCRIBE_ENDPOINT,
    'fal-ai/elevenlabs/speech-to-text/scribe-v2');
  assert.deepEqual(SCRIBE_SCHEMA.input.required, ['audio_url']);
  for (const k of ['audio_url', 'language_code', 'keyterms', 'diarize',
    'tag_audio_events']) assert.ok(SCRIBE_SCHEMA.input.properties[k], k);
  assert.deepEqual(SCRIBE_SCHEMA.output.required,
    ['text', 'language_code', 'language_probability', 'words']);
});

test('the input is the sound as a data URI, checked by the snapshot', () => {
  const i = scribeInput(SOUND, { language: 'ara', keyterms: ['x'] });
  assert.match(i.audio_url, /^data:audio\/mpeg;base64,AQIDBA==$/);
  assert.equal(i.language_code, 'ara');
  assert.equal(i.diarize, false);
  assert.deepEqual(inputProblems(i), []);
  assert.throws(() => scribeInput(new Uint8Array()), /no sound/);
  assert.throws(() => scribeInput(new Uint8Array(MAX_AUDIO_BYTES + 1)),
    /most one request takes/);
});

test('an input field fal does not know fails (planted)', () => {
  assert.deepEqual(inputProblems({ audio_url: 'u', speakers: 2 }),
    ["input.speakers is not in fal's schema"]);
  assert.deepEqual(inputProblems({}), ['input.audio_url is missing']);
  assert.deepEqual(inputProblems({ audio_url: 'u', diarize: 'yes' }),
    ['input.diarize is string, not boolean']);
  assert.match(inputProblems({ audio_url: 'u', keyterms: [1] })[0],
    /keyterms\[0\] is number, not string/);
});

test('the recorded answer passes; a changed answer fails loudly', () => {
  assert.doesNotThrow(() => scribeOutput(example()));
  const { words, ...rest } = example();
  assert.throws(() => scribeOutput(rest), /output.words is missing/);
  assert.throws(() => scribeOutput({ ...example(), language_code: 1 }),
    /language_code is number/);
  const w = example();
  delete w.words[0].type;
  assert.throws(() => scribeOutput(w), /words\[0\].type is missing/);
});

test('the recorded answer reads as a note keeps it', () => {
  const v = readScribe(example());
  assert.equal(v.language, 'eng');
  assert.equal(v.arabic, false);
  assert.equal(v.words[0].text, 'Hey,');
  assert.ok(v.words.every((w) => w.text.trim() !== ''));
  assert.equal(v.seconds, v.words.at(-1).end);
  const ar = { ...example(), language_code: 'ara', language_probability: 1 };
  assert.equal(readScribe(ar).arabic, true);
  assert.equal(readScribe({ ...ar, language_code: 'arm' }).arabic, false);
  assert.equal(readScribe({ ...ar, language_probability: 0.3 }).arabic,
    false);
});

function fakeSend(answers) {
  const calls = [];
  const send = async (url, init = {}) => {
    calls.push({ url, method: init.method ?? 'GET', body: init.body });
    const a = answers.shift();
    return new Response(JSON.stringify(a.body), { status: a.status ?? 200 });
  };
  return { send, calls };
}

test('one submit, a poll to COMPLETED, one read', async () => {
  const q = { request_id: 'r1', status_url: 'https://queue.fal.run/s',
    response_url: 'https://queue.fal.run/r' };
  const { send, calls } = fakeSend([{ body: q },
    { body: { status: 'IN_QUEUE' } }, { body: { status: 'COMPLETED' } },
    { body: example() }]);
  const out = await scribeRun(SOUND, { send, sleep: async () => {} });
  assert.equal(out.language_code, 'eng');
  assert.deepEqual(calls.map((c) => c.method),
    ['POST', 'GET', 'GET', 'GET']);
  assert.equal(calls[0].url, `https://queue.fal.run/${SCRIBE_ENDPOINT}`);
  assert.deepEqual(inputProblems(JSON.parse(calls[0].body)), []);
});

test('a refusal or a timeout is an error, never a quiet null', async () => {
  const locked = fakeSend([{ status: 403,
    body: { detail: 'User is locked. Reason: Exhausted balance.' } }]);
  await assert.rejects(scribeRun(SOUND, { send: locked.send }),
    /submit 403.*Exhausted balance/);
  const q = { request_id: 'r2', status_url: 's', response_url: 'r' };
  const slow = fakeSend([{ body: q }, ...Array(5).fill(
    { body: { status: 'IN_PROGRESS' } })]);
  await assert.rejects(scribeRun(SOUND, { send: slow.send, waitMs: 4000,
    sleep: async () => {} }), /not done in 4000 ms \(request r2\)/);
  const bad = fakeSend([{ body: { request_id: 'r3' } }]);
  await assert.rejects(scribeRun(SOUND, { send: bad.send }),
    /no status or response address/);
});
