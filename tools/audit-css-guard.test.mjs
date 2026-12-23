// A design's CSS is read as the browser reads it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cssFaults } from './lib/site-build/css-guard.mjs';

const loads = (css) => cssFaults(css).some((f) => /load|embed|escape/.test(f));

test('a picture is not fetched, however it is written', () => {
  for (const css of ['.x{background:u\\72l(https://x.example/a.png)}',
    '.x{background:image-set("https://x.example/a.png" 1x)}',
    '.x{background:-webkit-image-set("https://x.example/a.png" 1x)}']) {
    assert.ok(loads(css), css);
  }
});

test('words are not added by an escaped property', () => {
  assert.notDeepEqual(cssFaults('.x::after{c\\6f ntent:"sale"}'), []);
});

test('plain styles still pass', () => {
  assert.deepEqual(cssFaults('.x{margin-inline:2rem;color:var(--ink)}'), []);
});
