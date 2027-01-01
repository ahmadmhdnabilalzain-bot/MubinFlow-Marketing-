// Runs 201 to 250 of the tools road (lib/talk-clock-property-testkit.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { runs } from './lib/talk-clock-kit.mjs';
import { one }
  from './lib/talk-clock-property-testkit.mjs';

// a process that dies in a call keeps every clock
test('tools road, runs 201 to 250', async () => {
  assert.equal(await runs(201, 250,
    one(true)), 'no run fails');
});
