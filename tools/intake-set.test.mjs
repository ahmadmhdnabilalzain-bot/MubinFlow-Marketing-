// The tools' door and the chat read one list (LEDGER 5dq): the same
// composition of a service's file and the files it shares.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  marketingIntakeComposed,
} from '../packages/contract/src/marketing-intake-files.ts';
import { intakeSet, requiredFields } from './lib/intake-set.mjs';

const SERVICES = ['website', 'logo-identity', 'organic-social',
  'search-optimisation', 'paid', 'paid-social', 'paid-search',
  'search-keywords'];

test('every service composes to the chat\'s own set', () => {
  for (const s of SERVICES) {
    assert.deepEqual(intakeSet(s), marketingIntakeComposed(s), s);
  }
});

test('the shared company lines are required at the door', () => {
  for (const s of SERVICES) {
    const need = requiredFields(intakeSet(s), 'software');
    assert.ok(need.includes('legalName'), s);
    assert.ok(need.includes('licence'), s);
  }
});
