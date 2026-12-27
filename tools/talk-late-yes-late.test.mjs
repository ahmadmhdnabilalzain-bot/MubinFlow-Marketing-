// The missing yes comes: after a run that stopped as it was asked, or after
// the held talk is released. The same command goes on and makes nothing.
// This file: `late`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lateYesFaults } from './lib/talk-walks.mjs';

test('late: the same command goes on and makes nothing', async () => {
  assert.deepEqual(await lateYesFaults('late'), []);
});
