import { test } from 'node:test';
import assert from 'node:assert/strict';
import { partsOf } from './web-tests.mjs';

test('every file is in one part and a browser file is on its own', () => {
  const files = ['tests/a.test.ts', 'tests/e2e/w.test.ts',
    'tests/b.test.ts', 'tests/c.test.ts'];
  const parts = partsOf(files, 2);
  assert.deepEqual(parts.flat().sort(), [...files].sort());
  assert.deepEqual(parts.at(-1), ['tests/e2e/w.test.ts']);
  assert.equal(parts.length, 3);
});
