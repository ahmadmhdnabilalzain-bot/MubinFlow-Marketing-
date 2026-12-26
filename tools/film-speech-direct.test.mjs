// A cast library voice speaks straight from ElevenLabs (never through
// fal): the plan is read before anything is paid, the writer may add
// delivery tags only, and the guide is on writer and judge (5aw).
// Stand-in account, seats and provider: nothing is sent or paid.
// GUIDE_PROOF_OUT=docs/proof keeps the printed calls.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { genFilmPorts } from './lib/social-genfilm-ports.mjs';
import { config, fakeModel } from './lib/gen-loop-testkit.mjs';
import { ROOT } from './lib/craft-handover.mjs';
import { jobDir } from './lib/usage.mjs';

// a whole small sound: a cut or wrong answer is not filed
const SOUND = new Uint8Array([73, 68, 51, 3, 0, 0, 0, 0, 0, 0, 255, 251]);
const GUIDE = 'docs/benchmarks/makers/sound-elevenlabs.md';
const LINE = 'Fresh from the oven at seven, come by.';
const PAID = async () => ({ tier: 'creator' });
const say = { text: LINE, voice: 'made-up-voice', language: 'en' };

async function withPorts(written, account, run) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'speech-'));
  const held = process.env.ELEVENLABS_API_KEY;
  process.env.ELEVENLABS_API_KEY = 'stand-in';
  const calls = [], sent = [];
  const seat = fakeModel({ draft: () => written,
    review: (c) => JSON.stringify({ adjustments: [], checked:
      [...String(c.carried ?? '').matchAll(/## segment (\S+)/g)]
        .map((m) => ({ segment: m[1], reason: 'read' })) }) }, calls);
  // as claudeAsk does: a usage line the paid call names as its plan (4tz)
  const ask = async (c) => {
    const at = jobDir(dir, 'film-speech');
    fs.mkdirSync(at, { recursive: true });
    fs.appendFileSync(path.join(at, 'usage.jsonl'), `${JSON.stringify({
      outcome: 'ok', delivered: true, step: `social-film-${c.step}`,
      pool: { segments: [{ id: 'x' }] }, callId: `call-${c.step}` })}\n`);
    return seat(c);
  };
  try {
    const d = await genFilmPorts({ job: 'film-speech', brief: {}, dir,
      jobsRoot: dir, via: 'loop', config: config(false), ask, account,
      http: async (r) => {
        sent.push({ url: r.url, body: JSON.parse(r.body) });
        return { status: 200, headers: { 'content-type': 'audio/mpeg' },
          body: SOUND };
      } });
    return await run({ d, calls, sent });
  } finally {
    if (held === undefined) delete process.env.ELEVENLABS_API_KEY;
    else process.env.ELEVENLABS_API_KEY = held;
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('speech goes straight to ElevenLabs with the guide', async () => {
  await withPorts(`[warmly] ${LINE}`, PAID, async (x) => {
    const got = await x.d.speech(say);
    assert.deepEqual([...got.bytes], [...SOUND]);
    assert.ok(got.costUsd > 0);
    const guide = fs.readFileSync(`${ROOT}/${GUIDE}`, 'utf8').trim();
    assert.ok(x.calls.length >= 2);
    for (const c of x.calls) assert.ok(c.task.includes(guide), c.step);
    assert.ok(x.sent.length > 0);
    for (const s of x.sent) {
      assert.match(s.url, /^https:\/\/api\.elevenlabs\.io\/v1\/text-to-/);
      assert.ok(s.url.includes('/made-up-voice?'));
      assert.deepEqual(s.body, { text: `[warmly] ${LINE}`,
        model_id: 'eleven_v4', language_code: 'en' });
    }
    const out = process.env.GUIDE_PROOF_OUT;
    if (out) fs.writeFileSync(`${out}/guide-calls-film-speech.txt`, [
      ...x.calls.map((c) => `== call: ${c.step}, ${c.task.length} `
        + `characters\nwhole ${GUIDE}: ${c.task.includes(guide)
          ? 'yes' : 'NO'}`),
      ...x.sent.map((s) => `== sent ${s.url}\n${JSON.stringify(s.body)}`)]
      .join('\n') + '\n');
  });
});

test('a writer that changes the approved words is stopped', async () => {
  await withPorts('Fresh bread at eight, come by.', PAID, async (x) => {
    await assert.rejects(x.d.speech(say), /approved words/);
    assert.equal(x.sent.length, 0);
  });
});

test('a plan that cannot be read, or is Free, stops first', async () => {
  const unread = async () => {
    throw new Error('the voice list answered 401');
  };
  for (const [account, why] of [[unread, /plan cannot be read.*user_read/],
    [async () => ({}), /plan cannot be read/],
    [async () => ({ tier: 'free' }), /plan is Free/]]) {
    await withPorts(LINE, account, async (x) => {
      await assert.rejects(x.d.speech(say), why);
      await assert.rejects(x.d.castVoice({ film: {}, list: {} }), why);
      assert.equal(x.calls.length + x.sent.length, 0);
    });
  }
});
