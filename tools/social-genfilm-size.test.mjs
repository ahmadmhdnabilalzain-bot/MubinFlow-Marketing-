// Reel films are asked in 720p (default) or 1080p, never 480p or 4K
// (owner rule 5ay), and priced at the size asked. Nothing is sent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filmRefusal, planShots, priceOf } from
  './lib/social-genfilm-plan.mjs';
import { planShotOp } from './lib/social-genfilm-ports.mjs';
import { estimate } from './lib/social-genfilm-long.mjs';

const film = (size) => ({ shots: [{ scene: 'A cup of coffee on a table',
  seconds: 4 }], ...(size ? { size } : {}) });
const sent = (size) => planShotOp({ planFalOp: (_m, _f, a) => a },
  {}, { fn: 'text-to-video', prompt: 'p', seconds: 4, size }).resolution;

test('a shot is asked at 720p unless the order asks 1080p', () => {
  assert.equal(sent(), '720p');
  assert.equal(sent('1080p'), '1080p');
});

test('an order asking another size is refused before anything', () => {
  for (const s of ['480p', '4K', '2K', 'big']) {
    assert.match(filmRefusal(film(s)).join(' '), /1080p or 720p/, s);
  }
  for (const s of [undefined, '720p', '1080p']) {
    assert.deepEqual(filmRefusal(film(s)), []);
  }
});

test('4k: a shot is priced at the size asked', () => {
  assert.equal(priceOf(planShots(film())), 400_000);
  assert.equal(priceOf(planShots(film('1080p'))), 800_000);
  const retry = { ...film('1080p'), retry: true };
  // was 1.60: wrong, one render of the shot and nothing else. Parts
  // 2.55, plate 0.13, take 2.88, the shot and its retake 1.60 each
  assert.equal(estimate(retry).micros, 8_760_000);
});
