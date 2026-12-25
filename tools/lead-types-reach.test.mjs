// The lead's push checks every package's types when a tools file that a
// package reads has changed, also one read through another file.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { reach } from './lead/types-reach.mjs';

const files = {
  'packages/a/src/x.ts': "import { y } from '../../../tools/lib/y.mjs';",
  'tools/lib/y.mjs': "import z from './z.mjs';",
  'tools/lib/z.mjs': 'export default 1;',
  'tools/lib/alone.mjs': "import './y.mjs';",
};
const used = reach(['packages/a/src/x.ts'], (f) => files[f],
  (f) => f in files);

test('a file read by a package is reached, and one behind it', () => {
  assert.ok(used.has('tools/lib/y.mjs'));
  assert.ok(used.has('tools/lib/z.mjs'));
});

test('a file no package reads is not', () => {
  assert.equal(used.has('tools/lib/alone.mjs'), false);
});
