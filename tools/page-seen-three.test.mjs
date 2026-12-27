// Two takes that differ are taken again, alone: two equal takes of three
// there are a look, three that differ are not.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { seenOf } from './lib/page-seen.mjs';
import { build } from './lib/page-seen-testkit.mjs';

const one = () => build({ 'about.html': null, 'ar/index.html': null,
  'index.html': '<!doctype html><meta charset="utf-8"><p>Fresh bread</p>' });

/** Spoils the takes of the widest view whose turn (from 1) is in `bad`. */
const spoiling = (bad) => {
  let n = 0;
  return async (take, at, name, size) => {
    const got = await take(at, name, size);
    if (size.width !== 1440 || size.scheme) return got;
    n += 1;
    return bad.includes(n) ? { ...got, picture: `spoiled ${n}` } : got;
  };
};

for (const [third, bad] of [['the first', [1, 4]], ['the second', [1, 3]]]) {
  test(`a third take that agrees with ${third} settles it`, async () => {
    const got = await seenOf(one(), { taking: spoiling(bad) });
    assert.equal(got.cannot, undefined);
  });
}

test('three takes that all differ are not a look', async () => {
  const got = await seenOf(one(), { taking: spoiling([1, 3, 4, 5]) });
  assert.match(got.cannot, /two takes of the same build differ/);
});
