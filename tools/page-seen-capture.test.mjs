// A browser that drops one capture under load does not hold a client's
// unchanged site: that view is looked at again alone. One it cannot take
// even alone is still "cannot say".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seenOf } from './lib/page-seen.mjs';
import { build } from './lib/page-seen-testkit.mjs';

const LOST = 'page.screenshot: Protocol error (Page.captureScreenshot): '
  + 'Unable to capture screenshot';
const ONE_PAGE = () => build({ 'about.html': null, 'ar/index.html': null });

test('a dropped capture is taken again alone', async () => {
  let n = 0;
  const taking = (take, ...a) => {
    n += 1;
    if (n === 2) throw new Error(LOST);
    return take(...a);
  };
  const got = await seenOf(ONE_PAGE(), { taking });
  assert.ok(got.mark, got.cannot);
});

test('a view that drops alone too is cannot say', async () => {
  const taking = (take, at, name, size) => {
    if (size.width === 390) throw new Error(LOST);
    return take(at, name, size);
  };
  const got = await seenOf(ONE_PAGE(), { taking });
  assert.match(got.cannot, /Unable to capture screenshot/);
});
