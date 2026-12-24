// A concept line may name the brand bare; the brief's rows never do, so
// the owner-terms gate has nothing to refuse (4sv).
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { unbranded } from './lib/site-rows.mjs';
import { ownerTermsFaults } from './lib/owner-terms-gate.mjs';

test('a bare brand in a concept line becomes "the company"', () => {
  const got = unbranded('What is MubinFlow?: one plain paragraph',
    'MubinFlow');
  assert.equal(got, 'What is the company?: one plain paragraph');
  assert.deepEqual(ownerTermsFaults(got, ['4sv']), []);
});

test('a product’s full name stays whole', () => {
  const line = 'MubinFlow - Projects: a tour of its own screens';
  assert.equal(unbranded(line, 'MubinFlow'), line);
});
