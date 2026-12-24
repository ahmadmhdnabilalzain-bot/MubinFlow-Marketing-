// The one door in front of every paid maker (LEDGER 5bq): no record of a
// written and second-read prompt, no payment.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildRecord, fileRecord, makerCall, recordFaults, requiredGuides,
  speechRecord, takeRecord } from './lib/prompt-record.mjs';

const NANO = 'google/nano-banana-3';
const PROMPT = 'A tin of dates on a linen cloth in soft window light.';
const line = () => fs.readFileSync(new URL('../docs/benchmarks/makers/'
  + 'picture-nano-banana-3.md', import.meta.url), 'utf8').split('\n')
  .map((l) => l.replace(/^[-*#\s]+/, '')).find((l) => l.length > 40);
const good = (over = {}) => buildRecord({ prompt: PROMPT, model: NANO,
  writerCallId: 'w1', reviewCallId: 'r1', followed: [line()],
  adjustments: [], ...over });
const call = (provider, p, json) => ({ provider, method: 'POST', path: p,
  json });
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'door-'));

test('the guides are the maker\'s pages of craft-handover', () => {
  const files = requiredGuides(NANO);
  assert.ok(files.includes('docs/benchmarks/makers/picture-nano-banana-3.md'));
  assert.ok(requiredGuides('eleven_v4').length);
  assert.throws(() => requiredGuides('nobody/unknown-1'), /no maker page/);
});

test('a sound record of the exact prompt passes', () => {
  assert.deepEqual(recordFaults(good(), PROMPT, NANO), []);
});

test('no record, an altered prompt and another prompt are refused', () => {
  assert.match(recordFaults(undefined, PROMPT, NANO)[0], /no written record/);
  assert.match(recordFaults(good(), `${PROMPT} No text.`, NANO).join(),
    /not the prompt on record/);
  assert.match(recordFaults(good({ prompt: 'Something else entirely.' }),
    PROMPT, NANO).join(), /not the prompt on record/);
});

test('a missing guide, a changed mark or no quoted line is refused', () => {
  const r = good();
  const cut = { ...r, guides: r.guides.slice(1) };
  assert.match(recordFaults(cut, PROMPT, NANO).join(), /lacks the guide/);
  const stale = { ...r, guides: r.guides.map((g) => ({ ...g,
    sha256: 'old' })) };
  assert.match(recordFaults(stale, PROMPT, NANO).join(), /has changed/);
  assert.match(recordFaults(good({ followed: ['an invented rule line'] }),
    PROMPT, NANO).join(), /guide line/);
});

test('no writer or no second reading is refused', () => {
  for (const over of [{ writerCallId: null }, { reviewCallId: null }]) {
    assert.match(recordFaults(good(over), PROMPT, NANO).join(),
      /second reading/);
  }
});

test('speech is held to the approved script, tags aside', () => {
  const r = speechRecord({ script: 'Open till ten.', approval: 'order 7' });
  assert.deepEqual(recordFaults(r, '[warm] Open till ten.'), []);
  assert.match(recordFaults(r, 'Open till nine.').join(), /approved script/);
  assert.match(recordFaults(speechRecord({ script: 'a', approval: '' }),
    'a').join(), /approval/);
});

test('a maker call is told from a thinking or listening call', () => {
  const k = (r) => makerCall(r)?.kind ?? null;
  assert.equal(k(call('fal', `/${NANO}`, { prompt: PROMPT })), 'picture');
  assert.equal(k(call('fal', `/${NANO}/edit`, { prompt: PROMPT })),
    'picture-edit');
  assert.equal(k(call('fal', '/alibaba/happy-wan/x', { prompt: 'p' })),
    'film');
  assert.equal(k(call('elevenlabs', '/v1/music', { prompt: 'p' })), 'sound');
  assert.equal(k(call('elevenlabs', '/v1/sound-generation', { text: 't' })),
    'sound');
  assert.equal(k(call('elevenlabs', '/v1/text-to-speech/abc',
    { text: 't' })), 'speech');
  assert.equal(k(call('higgsfield', '/a/soul', { prompt: 'p' })), 'picture');
  assert.equal(k(call('google', '/v1beta/models/gemini-3-pro-image'
    + ':generateContent', { contents: [{ parts: [{ text: 'p' }] }] })),
  'picture');
  assert.equal(k(call('google', '/v1beta/models/gemini-4-flash'
    + ':generateContent', { contents: [{ parts: [{ text: 'p' }] }] })), null);
  assert.equal(k(call('fal', '/openrouter/router/video', { prompt: 'p' })),
    null);
  assert.equal(k(call('fal', '/fal-ai/hunyuan-3d/v3.1/pro/image-to-3d',
    { input_image_url: 'u' })), null);
});

test('a filed record pays once: a retry needs its own', () => {
  const dir = tmp();
  const r = call('fal', `/${NANO}`, { prompt: PROMPT });
  assert.match(takeRecord(r, dir).why, /no written record/);
  fileRecord(good());
  assert.equal(takeRecord(r, dir).why, undefined);
  assert.match(takeRecord(r, dir).why, /no written record/);
  const filed = fs.readFileSync(path.join(dir, 'prompt-records.jsonl'),
    'utf8');
  assert.equal(filed.trim().split('\n').length, 1);
});

test('a set of candidates of one reviewed prompt is declared', () => {
  const dir = tmp();
  const r = call('fal', `/${NANO}`, { prompt: PROMPT });
  fileRecord(good(), { draws: 2 });
  assert.equal(takeRecord(r, dir).why, undefined);
  assert.equal(takeRecord(r, dir).why, undefined);
  assert.ok(takeRecord(r, dir).why);
});
