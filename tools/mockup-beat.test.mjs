import { test } from 'node:test';
import assert from 'node:assert/strict';
import { drawStage, parseArgs, rivalStill } from './mockup-beat.mjs';

test('mockup beat needs an id and a page and refuses unknown flags', () => {
  assert.throws(() => parseArgs(['--id', 'hand']), /required/);
  assert.throws(() => parseArgs(['--x']), /unknown argument/);
  assert.deepEqual(parseArgs(['--said', 'what I made',
    '--id', 'a', '--page', 'b']),
    { round: 1, id: 'a', page: 'b', said: 'what I made' });
});

test('a page with no capture is refused, not guessed', () => {
  assert.throws(() => rivalStill('no-such-mockup', '/tmp/x.png'),
    /no capture/);
});

test('a failed draw still closes its browser', async () => {
  let closed = false;
  await assert.rejects(drawStage({ browser: { close: async () => {
    closed = true; } }, page: { evaluate: async () => {
    throw new Error('lost'); } } }, 'hand', {}), /lost/);
  assert.equal(closed, true);
});
