// A review's notes are not client copy: the size-word check (4rb) is
// dropped for a review step only; every other fault, and every fault of
// a make step, stays.
import test from 'node:test';
import assert from 'node:assert/strict';
import { copyAmbitionFaults } from './lib/ambition-gate.mjs';
import { reviewFaults } from './lib/usage.mjs';

const f = ['copyAmbitionFaults: ambition ("only a prop")',
  'aiWordFaults: AI is the headline'];

test('a review step drops only the size-word fault', () => {
  assert.deepEqual(reviewFaults({ stepKind: 'review' }, f), [f[1]]);
});

test('a make step keeps every fault', () => {
  assert.deepEqual(reviewFaults({ stepKind: 'make' }, f), f);
});

test('a part of a page may be small; the client and the work never', () => {
  for (const t of ['the Live mark is a small dot with light words.',
    'The caption is small grey type.']) {
    assert.deepEqual(copyAmbitionFaults(t), [], t);
  }
  for (const t of ['The company is a small one.', 'The client is small.',
    'The offer is a basic website.', 'It is a small business.']) {
    assert.notDeepEqual(copyAmbitionFaults(t), [], t);
  }
});
