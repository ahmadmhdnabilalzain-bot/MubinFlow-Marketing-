// The fragment field is remounted when the quality level changes its
// count, so the new material must be displaced again.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const src = fs.readFileSync(new URL(
  '../templates/spatial-starter/src/scene/FragmentField.tsx',
  import.meta.url), 'utf8');

test('displacement is applied again after a remount', () => {
  assert.match(src, /<instancedMesh key=\{count\}/);
  assert.match(src, /applyDisplacement\([^;]+;\s*\}, \[uniforms, count\]\);/);
});
