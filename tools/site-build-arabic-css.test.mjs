// A design is never refused over Arabic spacing (22 December: the home
// page was lost after two paid repairs): code sets it on Arabic pages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arabicCss } from './lib/site-build/arabic-css.mjs';
import { arabicBody, arabicTracking } from './lib/ui-bans-type.mjs';

const SEAT = '.x-say{font-size:14px;line-height:1.5;color:red}'
  + '.statement{line-height:1.3}.x h2{line-height:1.04;letter-spacing:-.02em}'
  + '@media (min-width:60rem){.x-say{line-height:1.45;margin:0}}';
const page = (css) => ({ text: '<html lang="ar" dir="rtl"><head><style>\n'
  + `${css}\n</style></head><body><p>نص</p></body></html>` });

test('planted: the seat\'s own values are refused on an Arabic page', () => {
  assert.ok(arabicBody(page(SEAT)).length >= 3);
  assert.ok(arabicTracking(page(SEAT)).length);
});

test('the same CSS fitted passes, and keeps everything else', () => {
  const css = arabicCss(SEAT);
  assert.deepEqual(arabicBody(page(css)), []);
  assert.deepEqual(arabicTracking(page(css)), []);
  assert.match(css, /\.x-say\{font-size:16px;line-height:1\.7;color:red\}/);
  assert.match(css, /@media \(min-width:60rem\)\{\.x-say\{line-height:1\.7;/);
});

test('a heading opens up less than body text, and a good value stays', () => {
  assert.match(arabicCss('h2{line-height:1.04}'), /1\.4/);
  assert.equal(arabicCss('p{line-height:1.85;margin:0}'),
    'p{line-height:1.85;margin:0}');
});

test('planted: nothing banned can hide in a value the Arabic page drops',
  async () => {
    const { cssFaults } = await import('./lib/site-build/css-guard.mjs');
    for (const css of [
      'p{po letter-spacing:0;sition:fixed}',
      'p{letter-spacing:0;position:fixed}',
      'p{dis letter-spacing:x;play:none;}',
      '.a{letter-spacing:/*;display:none;*/0}',
    ]) {
      const kept = arabicCss(css);
      assert.ok(!/position:fixed|display:none/.test(kept)
        || cssFaults(css).length, css);
    }
    assert.deepEqual(cssFaults('.x-a{letter-spacing:-.02em;margin:0}'), []);
  });
