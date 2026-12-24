// The one door in front of every paid maker (LEDGER 5bq): no record of a
// written and second-read prompt, no payment.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { code, walk } from './lib/door-scan.mjs';
import { guidelinesOf } from './lib/plan-guidelines.mjs';
import { PAID_HOSTS } from './lib/usage-meter.mjs';
import { gatedFetch, jobDir, USAGE_FILE, withUsage, writeCap }
  from './lib/usage.mjs';
import { buildRecord, fileRecord, makerCall, recordFaults, requiredGuides,
  RECORD_FILE,
  speechRecord, takeRecord } from './lib/prompt-record.mjs';
import { DIRECTOR_CALLS, standDirection }
  from './lib/picture-direction-testkit.mjs';
import { approvedScript, standInCalls }
  from './lib/prompt-record-testkit.mjs';
import { AUDIT_OPEN } from './lib/audit-hold.mjs';
import { config } from './lib/pre-make.mjs';
// the audit hold (5cm) opened in code: a stand-in is paid
const OPEN = { ...config(), [AUDIT_OPEN]: true };

const NANO = 'google/nano-banana-3';
const PROMPT = 'A tin of dates on a linen cloth in soft window light.';
const line = () => fs.readFileSync(new URL('../docs/benchmarks/makers/'
  + 'picture-nano-banana-3.md', import.meta.url), 'utf8').split('\n')
  .map((l) => l.replace(/^[-*#\s]+/, '')).find((l) => l.length > 40);
const good = (over = {}) => buildRecord({ prompt: PROMPT, model: NANO,
  writerCallId: 'w1', reviewCallId: 'r1', followed: [line()],
  adjustments: [], direction: standDirection(), ...over });
// the calls good() names, as the job's usage lines show them
const CALLS = ['w1', 'r1', ...DIRECTOR_CALLS].map((callId) => ({ callId,
  outcome: 'ok' }));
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
  const approval = approvedScript(tmp(), 'Open till ten.');
  const r = speechRecord({ script: 'Open till ten.', approval });
  assert.deepEqual(recordFaults(r, '[warm] Open till ten.'), []);
  assert.match(recordFaults(r, 'Open till nine.').join(), /approved script/);
  for (const made of ['', 'order 7']) {
    assert.match(recordFaults(speechRecord({ script: 'a', approval: made }),
      'a').join(), /no filed approval/);
  }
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
  assert.match(takeRecord(r, dir, CALLS).why, /no written record/);
  fileRecord(good());
  assert.equal(takeRecord(r, dir, CALLS).why, undefined);
  assert.match(takeRecord(r, dir, CALLS).why, /no written record/);
  const filed = fs.readFileSync(path.join(dir, 'prompt-records.jsonl'),
    'utf8');
  assert.equal(filed.trim().split('\n').length, 1);
});

test('a made-up writer or second reading id buys nothing', () => {
  const r = call('fal', `/${NANO}`, { prompt: PROMPT });
  fileRecord(good({ reviewCallId: 'invented' }));
  assert.match(takeRecord(r, tmp(), CALLS).why, /invented is not an/);
});

test('a set of candidates of one reviewed prompt is declared', () => {
  const dir = tmp();
  const r = call('fal', `/${NANO}`, { prompt: PROMPT });
  fileRecord(good(), { draws: 2 });
  assert.equal(takeRecord(r, dir, CALLS).why, undefined);
  assert.equal(takeRecord(r, dir, CALLS).why, undefined);
  assert.ok(takeRecord(r, dir, CALLS).why);
});

// Every maker host is paid through the gateway, where the door stands: a
// new file that calls one with its own request fails here (5bq, 5br).
const MAKER_HOSTS = Object.entries(PAID_HOSTS).filter(([, p]) =>
  ['fal', 'google', 'elevenlabs', 'higgsfield', 'runpod'].includes(p))
  .map(([h]) => h.replace(/\./g, '\\.'));
const HOST = new RegExp(`(?<![\\w.-])(${MAKER_HOSTS.join('|')})(?![\\w-])`);
// `fetch(url: string)` is a type's method, not a call
const OWN_CALL = /(?<![.\w])fetch\((?!\w+: )|https?\.request\(|\bcurl\b/;
const GATE = /gated(Fetch|Http)\b/;
const pastDoor = (text) => {
  const t = code(text);
  return HOST.test(t) && OWN_CALL.test(t) && !GATE.test(t);
};

test('no source file calls a maker host past the gateway', () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
    '..');
  const found = ['tools', 'packages', 'apps', 'engines']
    .flatMap((d) => walk(path.join(root, d)))
    .filter((f) => pastDoor(fs.readFileSync(f, 'utf8')))
    .map((f) => path.relative(root, f));
  assert.deepEqual(found, []);
});

test('the scan catches a new file that pays a maker itself', () => {
  assert.ok(pastDoor('await fetch("https://api.elevenlabs.io/v1/music");'));
  assert.ok(pastDoor('fetch("https://api.runpod.ai/v2/x/run");'));
  assert.ok(!pastDoor('gatedFetch("https://queue.fal.run/x");'));
});

test('the gateway refuses, before it pays, what has no record', async () => {
  const root = tmp();
  const ctx = { job: 'INT-door-test', step: 'gen', premake: OPEN,
    role: 'generation-specialist',
    service: 'logo-and-identity', root, checklist: guidelinesOf().files,
    planId: 'plan-1' };
  writeCap(jobDir(root, 'INT-door-test'), 100);
  standInCalls(jobDir(root, 'INT-door-test'),
    ['w1', 'r1', ...DIRECTOR_CALLS]);
  // the plan call a render names, as the loop's writer leaves it (4tz)
  fs.appendFileSync(path.join(jobDir(root, 'INT-door-test'), USAGE_FILE),
    `${JSON.stringify({ callId: 'plan-1', outcome: 'ok', delivered: true,
      pool: { segments: ['s1'] } })}\n`);
  const real = globalThis.fetch;
  const sent = [];
  globalThis.fetch = async (url) => {
    sent.push(String(url));
    return new Response('{"request_id":"r1"}', { status: 200 });
  };
  const pay = (prompt) => withUsage(ctx, () => gatedFetch(
    `https://queue.fal.run/${NANO}`, { method: 'POST',
      body: JSON.stringify({ prompt }) }));
  try {
    await assert.rejects(pay(PROMPT), /no written record/);
    fileRecord(good());
    await assert.rejects(pay(`${PROMPT} No text.`), /is refused/);
    assert.deepEqual(sent, [], 'nothing went out');
    await pay(PROMPT);
    assert.equal(sent.length, 1);
    assert.ok(fs.existsSync(path.join(jobDir(root, 'INT-door-test'),
      RECORD_FILE)), 'the record is filed with the job');
    await assert.rejects(pay(PROMPT), /no written record/);
  } finally { globalThis.fetch = real; }
});

test('reference pictures add nothing to the words on record', () => {
  const got = makerCall(call('google', '/v1beta/interactions', {
    model: 'models/gemini-nano-banana-3', input: [{ type: 'image',
      data: 'x' }, { type: 'text', text: PROMPT }] }));
  assert.equal(got.prompt, PROMPT);
});
