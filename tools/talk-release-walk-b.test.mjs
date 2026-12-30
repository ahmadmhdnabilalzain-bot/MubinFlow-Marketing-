// The other half of talk-release-walk.test.mjs's kinds.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rows } from './lib/talk-rows.mjs';
import { half, releaseFaults } from './lib/talk-walks.mjs';

test('the two halves are every kind', () => {
  assert.deepEqual([...half(0), ...half(1)].sort(), rows().sort());
});

test('a release, or the clock alone, moves every held talk: half two',
  async () => {
    assert.deepEqual(await releaseFaults(half(1)), []);
  });
