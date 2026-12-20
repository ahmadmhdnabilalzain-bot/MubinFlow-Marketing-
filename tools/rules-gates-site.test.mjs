// LEDGER 4sh 15: sideways scroll fails the site check; its planted fault.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { overflowResult } from
  '../packages/site-check/src/bar/checks.mjs';

const tours = (overflow) => ({ 390: { steps: [
  { y: 0, overflow: false, sw: 390, iw: 390 },
  { y: 800, overflow, sw: overflow ? 520 : 390, iw: 390 }] } });

test('overflowResult fails a stop that scrolls sideways', () => {
  assert.equal(overflowResult(tours(true)).status, 'FAIL');
});

test('overflowResult passes when no stop scrolls sideways', () => {
  assert.equal(overflowResult(tours(false)).status, 'PASS');
});
