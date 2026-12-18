import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseArgs, rivalStill } from './mockup-beat.mjs';

test('mockup beat needs an id and a page and refuses unknown flags', () => {
  assert.throws(() => parseArgs(['--id', 'hand']), /required/);
  assert.throws(() => parseArgs(['--x']), /unknown argument/);
  assert.deepEqual(parseArgs(['--id', 'a', '--page', 'b']),
    { round: 1, id: 'a', page: 'b' });
});

test('a page with no capture is refused, not guessed', () => {
  assert.throws(() => rivalStill('no-such-mockup', '/tmp/x.png'),
    /no capture/);
});
