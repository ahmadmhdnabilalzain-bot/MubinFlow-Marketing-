// Where two takes of one view differ, the answer says where, so a moving
// part is named and not guessed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { seenOf } from './lib/page-seen.mjs';
import { build, png } from './lib/page-seen-testkit.mjs';

test('two differing takes name the part of the picture', async () => {
  let n = 0;
  // every take but the first of each view is a picture of another colour
  const taking = async (take, at, name, size) => {
    const got = await take(at, name, size);
    n += 1;
    fs.writeFileSync(got.shot, png(n, 0, 0));
    return { ...got, picture: String(n) };
  };
  const dir = build({ 'about.html': null, 'ar/index.html': null });
  const got = await seenOf(dir, { taking });
  assert.match(got.cannot, /differ: .*\(picture\) at 0,0 40x40/);
});
