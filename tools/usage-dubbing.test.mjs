// Dubbing is filed in full: by the minute of the film and the language,
// at the dubbing model's own price (ElevenLabs), and by the second of
// the film that was sent (fal). The request does not hold the length,
// so the caller says it (`meter`).
import test from 'node:test';
import assert from 'node:assert/strict';
import { estimateCall, readRequest } from './lib/usage-meter.mjs';

const post = (path, meter, host = 'https://api.elevenlabs.io') =>
  estimateCall(readRequest(`${host}${path}`, 'POST', '{}', meter));
const meter = (languages) => ({ seconds: 150, languages,
  model: 'dubbing_v2' });

test('a dubbing project is filed at one language of the film', () => {
  const e = post('/v1/dubbing/project', meter(1));
  assert.equal(e.micros, 3 * 2_200_000);
  assert.deepEqual(e.rows, ['elevenlabs/dubbing_v2']);
  assert.equal(e.model, 'dubbing_v2');
});

test('the first language is in the project charge, the next not', () => {
  assert.equal(post('/v1/dubbing/project/p1/language', meter(0)).micros, 0);
  assert.equal(post('/v1/dubbing/project/p1/language', meter(1)).micros,
    3 * 2_200_000);
});

test('with no length said, a dub is not filed as a sound effect', () => {
  const e = post('/v1/dubbing/project');
  assert.deepEqual(e.rows, ['elevenlabs/dubbing_v2']);
  assert.equal(e.micros, 2_200_000);
});

test('a fal dub is filed for the whole film', () => {
  const e = post('/fal-ai/elevenlabs/dubbing', { seconds: 95 },
    'https://queue.fal.run');
  assert.equal(e.micros, 95 * 10_000);
});
