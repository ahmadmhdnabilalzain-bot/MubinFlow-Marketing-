// Runs 51 to 100 of the tools road (lib/talk-clock-property-testkit.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { runs } from './lib/talk-clock-kit.mjs';
import { one }
  from './lib/talk-clock-property-testkit.mjs';

// two hundred random runs keep every clock
test('tools road, runs 51 to 100', async () => {
  assert.equal(await runs(51, 100,
    one(false)), 'no run fails');
});
