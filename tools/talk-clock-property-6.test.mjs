// Runs 251 to 300 of the tools road (lib/talk-clock-property-testkit.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { runs } from './lib/talk-clock-kit.mjs';
import { one }
  from './lib/talk-clock-property-testkit.mjs';

// a process that dies in a call keeps every clock
test('tools road, runs 251 to 300', async () => {
  assert.equal(await runs(251, 300,
    one(true)), 'no run fails');
});
