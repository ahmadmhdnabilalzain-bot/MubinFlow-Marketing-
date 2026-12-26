// The tools' door reads the chat's list (LEDGER 5dq): a service's file
// with the files it shares.
import test from 'node:test';
import assert from 'node:assert/strict';
import { intakeSet, requiredFields } from './lib/intake-set.mjs';

const SERVICES = ['website', 'logo-identity', 'organic-social',
  'search-optimisation', 'paid', 'paid-social', 'paid-search',
  'search-keywords'];

test('the shared company lines are required at the door', () => {
  for (const s of SERVICES) {
    const need = requiredFields(intakeSet(s), 'software');
    assert.ok(need.includes('legalName'), s);
    assert.ok(need.includes('licence'), s);
  }
});
