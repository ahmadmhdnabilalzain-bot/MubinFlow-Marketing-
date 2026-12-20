// Visual making is paused (LEDGER 4tr): the picture step makes no call
// and no money moves unless MARKETING_PICTURES=1; the order goes on with
// a labelled stand-in. Each rule has a planted fault.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  makePicture, picturesPaused, standInPng,
} from './lib/social-pictures.mjs';

test('paused by default, open only on the owner\'s word', () => {
  assert.equal(picturesPaused({}), true);
  assert.equal(picturesPaused({ MARKETING_PICTURES: '0' }), true);
  assert.equal(picturesPaused({ MARKETING_PICTURES: '1' }), false);
});
test('planted: a paused run makes no call and says why', async () => {
  const was = process.env.MARKETING_PICTURES;
  delete process.env.MARKETING_PICTURES;
  const r = await makePicture({ prompt: 'bread', job: 'INT-x', dir: '/x' });
  if (was !== undefined) process.env.MARKETING_PICTURES = was;
  assert.equal(r.ok, false);
  assert.match(r.why, /paused \(4tr\)/);
});
test('the stand-in is a real PNG', () => {
  const b = standInPng();
  assert.deepEqual([...b.subarray(0, 4)], [0x89, 0x50, 0x4e, 0x47]);
});
