// The tests' stand-in for the two seats of a "stands" names only the taste
// it is told of: a hard finding put through it still holds the piece.
import assert from 'node:assert/strict';
import test from 'node:test';
import { lifting } from './lib/had-testkit.mjs';
import { liftAsk } from './lib/lift-ask.mjs';

const SAID = { 'Flat light': 'light' };
const asked = (review) => liftAsk({}, { review, reviewer: 'creative-director',
  taken: ['creative-director'], ask: async (_s, task) => lifting(task, SAID) });

test('the taste the test names is lifted', async () => {
  assert.equal((await asked('Flat light.')).lifted, true);
});

test('planted: a finding the test does not name as taste holds', async () => {
  const got = await asked('Flat light.\nThe handle is bent.');
  assert.deepEqual([got.lifted, got.why], [false, 'a finding is defect']);
});
