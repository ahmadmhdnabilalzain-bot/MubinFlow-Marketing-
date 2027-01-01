// Runs 101 to 200 of the tools road (lib/talk-clock-property-testkit.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { runs } from './lib/talk-clock-kit.mjs';
import { one, PASSABLE }
  from './lib/talk-clock-property-testkit.mjs';

// a manager with someone above, on uneven passes
test('tools road, runs 101 to 200', async () => {
  assert.equal(await runs(101, 200,
    one(false, PASSABLE, true)), 'no run fails');
});
