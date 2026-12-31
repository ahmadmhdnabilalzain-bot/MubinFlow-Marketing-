// The signed visitor actions reach the order, and only when signed.
import assert from 'node:assert/strict';
import test from 'node:test';
import { intakeFields } from './lib/client-benchmarks.mjs';

const PAIRS = [{ action: 'Book a visit', target: '0501234567' }];

test('the signed actions are the order\'s actions', () => {
  assert.deepEqual(intakeFields({ actions: PAIRS }).actions, PAIRS);
});

test('none signed: the order holds none, never a default', () => {
  assert.equal('actions' in intakeFields({}), false);
});
