// The audit hold (LEDGER 5cm), planted on each road: the gateway refuses
// every paid picture, film, 3D and sound call while the audit is open.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { auditRefusal, lifted, mediaOf, readHold }
  from './lib/audit-hold.mjs';
import { openGate } from './lib/pre-make.mjs';
import { gatedFetch, withUsage } from './lib/usage.mjs';

const ROOT = path.join(import.meta.dirname, '..');
const json = (url, body) => [url, { method: 'POST',
  body: JSON.stringify(body) }];
const ROADS = {
  picture: json('https://queue.fal.run/google/nano-banana-3',
    { prompt: 'a chair' }),
  'picture edit': json('https://queue.fal.run/google/nano-banana-3/edit',
    { prompt: 'a chair' }),
  upscale: json('https://queue.fal.run/fal-ai/topaz/upscale/image', {}),
  film: json('https://queue.fal.run/fal-ai/kling-video/v3/pro/text-to-video',
    { prompt: 'a chair' }),
  '3D': json('https://queue.fal.run/fal-ai/hunyuan-3d/v3/text-to-3d',
    { prompt: 'a chair' }),
  sound: json('https://api.elevenlabs.io/v1/sound-generation',
    { text: 'rain' }),
  speech: json('https://api.elevenlabs.io/v1/text-to-speech/abc',
    { text: 'hello' }),
  music: json('https://api.elevenlabs.io/v1/music', { prompt: 'calm' }),
  'google picture': json('https://generativelanguage.googleapis.com/v1beta/'
    + 'models/gemini-4-pro-image:generateContent', { contents: [] }),
  higgsfield: json('https://api.higgsfield.ai/v1/generate', { prompt: 'x' }),
  runpod: json('https://api.runpod.ai/v2/abc/run', { input: {} }),
};

for (const [road, [url, init]] of Object.entries(ROADS)) {
  test(`planted: ${road} is refused while the audit is open`, async () => {
    let sent = 0;
    const real = globalThis.fetch;
    globalThis.fetch = async () => { sent += 1; return new Response('{}'); };
    try {
      // the pause is lifted here, the audit is not: a JSON copy of the
      // open gate carries no opener
      const premake = JSON.parse(JSON.stringify(openGate()));
      await assert.rejects(withUsage({ premake }, () => gatedFetch(url,
        init)), /audit is open \(LEDGER/);
    } finally { globalThis.fetch = real; }
    assert.equal(sent, 0);
  });
}

test('listening and thinking are not held', () => {
  assert.equal(mediaOf({ provider: 'elevenlabs', path: '/v1/speech-to-text',
    json: {} }), null);
  assert.equal(mediaOf({ provider: 'anthropic', path: '/v1/messages',
    json: { model: 'claude-sonnet-5-6' } }), null);
});

test('only the owner\'s named yes lifts it; a bare false does not', () => {
  assert.equal(readHold().held, true);
  assert.equal(lifted({ held: false }), false);
  assert.equal(lifted({ held: false, lifted: { by: 'lead', ledger: '5cz' } }),
    false);
  assert.equal(lifted({ held: false, lifted: { by: 'owner', ledger: '5cz' } }),
    true);
});

test('a lifted file names a real ledger entry', () => {
  const h = readHold();
  const ledger = fs.readFileSync(path.join(ROOT, 'LEDGER.md'), 'utf8');
  if (h.held === false) assert.ok(ledger.includes(`**${h.lifted.ledger}**`));
});

test('a test opens it in code; a JSON file cannot', () => {
  const r = { provider: 'higgsfield', path: '/x', json: {} };
  assert.equal(auditRefusal(r, '', openGate()), null);
  assert.match(auditRefusal(r, '',
    JSON.parse(JSON.stringify(openGate()))),
    /audit is open/);
});

test('planted: only tests and the gate name the opener', () => {
  const lib = path.join(ROOT, 'tools');
  const bad = fs.readdirSync(lib, { recursive: true }).filter((f) =>
    /\.mjs$/.test(f) && !/\.test\.|testkit|audit-hold|pre-make/.test(f))
    .filter((f) => /AUDIT_OPEN/.test(fs.readFileSync(path.join(lib, f),
      'utf8')));
  assert.deepEqual(bad, []);
});
