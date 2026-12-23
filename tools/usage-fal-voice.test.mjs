import test from 'node:test';
import assert from 'node:assert/strict';
import { estimateCall, readRequest, readAnswer } from './lib/usage-meter.mjs';

const req = (endpoint, body) => readRequest(
  `https://queue.fal.run/${endpoint}`, 'POST', JSON.stringify(body));

// A fal speech or dubbing call is filed at the table's figure, never
// at "unknown" and never at the USD 1 fallback.
test('speech is filed at 100 millionths a character', () => {
  const r = req('fal-ai/elevenlabs/tts/eleven-v3',
    { text: 'x'.repeat(250), voice: 'v', language_code: 'en' });
  const e = estimateCall(r);
  assert.equal(e.basis, 'estimate');
  assert.equal(e.micros, 25_000);
  const a = readAnswer(r, e, 200, { 'content-type': 'application/json' },
    Buffer.from('{"request_id":"r1"}'));
  assert.equal(a.micros, 25_000);
});

test('a dub is filed at 10,000 millionths a second, held at 30 s',
  () => {
    const r = req('fal-ai/elevenlabs/dubbing',
      { video_url: 'data:video/mp4;base64,AAAA', target_lang: 'ar' });
    const e = estimateCall(r);
    assert.equal(e.micros, 300_000);
    assert.deepEqual(e.rows, ['fal/fal-ai/elevenlabs/dubbing']);
    const a = readAnswer(r, e, 200, {}, Buffer.from('{}'));
    assert.equal(a.micros, 300_000);
  });
