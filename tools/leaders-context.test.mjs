import test from 'node:test';
import assert from 'node:assert/strict';
import { leadersContext } from './lib/leaders-context.mjs';

test('the leaders standard opens the council context', () => {
  const t = leadersContext();
  assert.match(t, /^THE STANDARD/);
  assert.match(t, /Copy standard from leaders: software-suite/);
});
test('a missing standard gives an empty block, never a throw', () => {
  assert.equal(leadersContext('no-such-category'), '');
});
