import test from 'node:test';
import assert from 'node:assert/strict';
import { runsNeeded } from './runs-needed.mjs';

test('low base rate needs more runs', () => {
  assert.equal(runsNeeded(0.1, 0.4), 32);
});
test('a hoped rate not above the base is refused', () => {
  assert.throws(() => runsNeeded(0.4, 0.4));
});
