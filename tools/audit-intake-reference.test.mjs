// A reference site of the intake is an address, not an empty box.
import test from 'node:test';
import assert from 'node:assert/strict';
import { signedIntakeProblems } from './lib/intake-gate.mjs';
import { signedIntake } from './lib/intake-testkit.mjs';

const faults = (url) => signedIntakeProblems(signedIntake({
  benchmarks: [{ url, like: 'calm layout' }] }))
  .filter((f) => f.startsWith('a reference'));

test('a blank address is not a reference', () => {
  assert.equal(faults('').length, 1);
  assert.equal(faults('   ').length, 1);
});

test('a real address is', () => {
  assert.deepEqual(faults('https://example.com/'), []);
});
