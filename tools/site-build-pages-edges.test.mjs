// One left and one right edge: the inner pages take the edge that the
// header and footer take (--edge), and set no share of their own.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const css = (f) => fs.readFileSync(new URL(
  `./lib/site-build/pages/${f}.css`, import.meta.url), 'utf8');

test('no inner page pads or indents its sides by a share of the window',
  () => {
    for (const f of ['about', 'contact', 'window', 'product']) {
      assert.doesNotMatch(css(f),
        /(padding(-inline)?|margin-inline-start):[^;}]*\b[56]vw/, f);
      assert.match(css(f), /var\(--edge\)/, f);
    }
  });

test('below the wide layout the sides take the same edge', () => {
  for (const f of ['about', 'contact', 'window', 'product', 'plain']) {
    assert.doesNotMatch(css(f),
      /padding:[0-9.a-z]+ 1\.25rem[ ;}]|padding-inline:1\.25rem/, f);
  }
});
