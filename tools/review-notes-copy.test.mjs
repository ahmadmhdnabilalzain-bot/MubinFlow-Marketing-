// A review's notes are not client copy: the size-word check (4rb) is
// dropped for a review step only; every other fault, and every fault of
// a make step, stays.
import test from 'node:test';
import assert from 'node:assert/strict';
import { reviewFaults } from './lib/usage.mjs';

const f = ['copyAmbitionFaults: ambition ("only a prop")',
  'aiWordFaults: AI is the headline'];

test('a review step drops only the size-word fault', () => {
  assert.deepEqual(reviewFaults({ stepKind: 'review' }, f), [f[1]]);
});

test('a make step keeps every fault', () => {
  assert.deepEqual(reviewFaults({ stepKind: 'make' }, f), f);
});
