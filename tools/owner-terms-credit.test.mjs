import test from 'node:test';
import assert from 'node:assert/strict';
import { ownerTermsFaults } from './lib/owner-terms-gate.mjs';

const ids = (t) => ownerTermsFaults(t, ['4sv']).map((f) => f.id);

test('the maker credit of a signed footer may name the brand alone', () => {
  assert.deepEqual(ids('MubinFlow is made by QuotesDone Technologies.'), []);
});

test('every other bare use of the brand is still refused', () => {
  for (const line of ['MubinFlow is the best.', 'Try MubinFlow today.',
    'MubinFlow is made for you.']) assert.deepEqual(ids(line), ['4sv']);
});
