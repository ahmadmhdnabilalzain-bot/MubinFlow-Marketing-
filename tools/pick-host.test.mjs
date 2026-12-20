// LEDGER 4ux: the choice is a pure function of load and cores.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickHost } from './pick-host.mjs';

test('load below cores gives subagent', () => {
  assert.equal(pickHost(3.9, 4), 'subagent');
});
test('load equal to cores gives session', () => {
  assert.equal(pickHost(4, 4), 'session');
});
test('load above cores gives session', () => {
  assert.equal(pickHost(9, 4), 'session');
});
