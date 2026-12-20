// LEDGER 4tn: a record with a banned made-by path is refused, and a 3D
// record that did not come through the gateway pipeline is refused.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { madeByProblems } from './lib/made-by-paths.mjs';
import { recordProblems } from './lib/element-library.mjs';

const rec = (madeBy) => ({ id: 'a', kind: 'models-3d', family: 'f',
  madeBy, licence: 'ours-never-sold', costUsd: 0, inputs: [],
  checks: { a: 'pass' } });

test('planted: code-drawn primitive shapes are refused', () => {
  assert.equal(madeByProblems(rec('code-drawn SphereGeometry'),
    'models-3d').length, 2);
});

test('planted: a 3D record with no gateway path is refused', () => {
  assert.match(madeByProblems(rec('blobs'), 'models-3d')[0],
    /must come from the gateway/);
});

test('the approved 3D path passes', () => {
  assert.deepEqual(madeByProblems(rec('gateway picture, image-to-3d, '
    + 'blender clean-up'), 'models-3d'), []);
});

test('the element library refuses a banned path in a record', () => {
  const p = recordProblems(rec('code-drawn primitive'), 'models-3d');
  assert.ok(p.some((x) => /banned path/.test(x)));
});
