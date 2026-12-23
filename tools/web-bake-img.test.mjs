// The image bakes read the fallback's picture however its HTML quotes
// it: double, single or no quotes.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fallbackImg } from './lib/web-img.mjs';
import { plainOf } from './lib/web-mounts.mjs';

test('src and alt are read in every quoting', () => {
  for (const tag of ['<img src="assets/a.png" alt="A bean">',
    "<img src='assets/a.png' alt='A bean'>",
    '<img src=assets/a.png alt="A bean">',
    '<img alt="A bean" SRC = assets/a.png />']) {
    const got = fallbackImg(`<p>x</p>${tag}`);
    assert.deepEqual([got.src, got.alt], ['assets/a.png', 'A bean'], tag);
  }
});

test('another attribute is never taken for src or alt', () => {
  const got = fallbackImg('<img data-src="no.png" title="a>b src=no.png" '
    + "src='yes.png' data-alt=\"no\">");
  assert.deepEqual([got.src, got.alt], ['yes.png', '']);
  assert.equal(fallbackImg('<img data-src="no.png">'), null);
  assert.equal(fallbackImg('<p>no picture</p>'), null);
});

test('the fallback words keep an alt in any quoting', () => {
  for (const tag of ["<img src='a.png' alt='A bean'>",
    '<img src=a.png alt=A>', '<img src="a.png" alt="A bean">']) {
    assert.match(plainOf(`<p>Roast</p>${tag}`), /^Roast A/, tag);
  }
});
