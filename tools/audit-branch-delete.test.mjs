import assert from 'node:assert/strict';
import test from 'node:test';
import { PROTECTED, refusal } from './branch-delete.mjs';

test('a protected branch is refused under every spelling', () => {
  for (const name of PROTECTED) {
    for (const spelt of [name, `origin/${name}`, `refs/heads/${name}`,
      `heads/${name}`]) {
      assert.match(refusal({ branch: spelt, reason: 'x' }), /refusing/,
        spelt);
    }
  }
});
