// A replay that found no recorded reason has shown nothing: it fails.
import assert from 'node:assert/strict';
import test from 'node:test';
import { replayPasses } from './converge-replay.mjs';

const res = (reasons, caught, stored = 0) => ({ reasons, caught, stored });
const clean = { clean: true };

test('no recorded reason is a failure', () => {
  assert.equal(replayPasses(res(0, 0), clean), false);
});

test('every reason told, nothing stored, a clean patch passes', () => {
  assert.equal(replayPasses(res(3, 3), clean), true);
});

test('a missed reason, a stored document or a bad patch fails', () => {
  assert.equal(replayPasses(res(3, 2), clean), false);
  assert.equal(replayPasses(res(3, 3, 1), clean), false);
  assert.equal(replayPasses(res(3, 3), { clean: false }), false);
});
