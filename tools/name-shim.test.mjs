// A long-running process registers the TypeScript loader again and again,
// and each time the helper's name grows by a 2: the page still has it.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { NAME_SHIM } from '../packages/site-look/src/name-shim.mjs';

test('every numbered and repeated helper name is defined', () => {
  const window = {};
  vm.runInNewContext(NAME_SHIM, { window });
  for (const name of ['__name', '__name7', '__name22', '__name22222',
    `__name${'2'.repeat(30)}`]) {
    assert.equal(typeof window[name], 'function', name);
  }
});
