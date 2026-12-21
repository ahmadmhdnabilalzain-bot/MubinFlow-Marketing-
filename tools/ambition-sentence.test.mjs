// The ambition refusal names the sentence it refused, so a run log
// shows what to reword (a client run would meet the same gap).
import test from 'node:test';
import assert from 'node:assert/strict';
import { copyAmbitionFaults } from './lib/ambition-gate.mjs';

test('the refusal quotes the offending sentence', () => {
  const text = 'Line one is fine.\n{"rejectedWhy": "The five do not '
    + 'need it: they already differ in structure."}\nLine three.';
  const out = copyAmbitionFaults(text.replace('do not need',
    'does not need'));
  assert.equal(out.length, 1);
  assert.match(out[0], /the sentence: ".*rejectedWhy.*does not need it/);
  assert.doesNotMatch(out[0], /Line one|Line three/);
});

test('clean text gives no fault', () => {
  assert.deepEqual(copyAmbitionFaults('A calm, exact page.'), []);
});
