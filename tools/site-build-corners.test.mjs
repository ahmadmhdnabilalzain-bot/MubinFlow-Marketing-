// The site has one scale of corners, whatever sizes a seat asks for.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CORNERS, oneScale } from './lib/site-build/corners.mjs';
import { cssFaults } from './lib/site-build/css-guard.mjs';

test('an odd corner takes the nearest size; a pill and 0 stay', () => {
  assert.equal(oneScale('.a{border-radius:12px;padding:12px}'),
    '.a{border-radius:8px;padding:12px}');
  assert.equal(oneScale('.a{border-radius:0 20px 5px 99px}'),
    '.a{border-radius:0 16px 4px 99px}');
  assert.equal(oneScale('.a{border-start-end-radius:24px}'),
    '.a{border-start-end-radius:16px}');
});

test('a seat is never refused over a corner', () => {
  assert.deepEqual(cssFaults('.btn{border-radius:12px}'), []);
});

test('our own styles keep to the scale', () => {
  for (const dir of ['./lib/site-build/', './lib/site-build/pages/']) {
    const at = new URL(dir, import.meta.url);
    for (const f of fs.readdirSync(at).filter((x) => x.endsWith('.css'))) {
      const css = fs.readFileSync(new URL(f, at), 'utf8');
      for (const [, v] of css.matchAll(/radius\s*:([^;}]*)/g)) {
        for (const [, n] of v.matchAll(/([\d.]+)px/g)) {
          assert.ok(+n >= 99 || CORNERS.includes(+n), `${f}: ${v}`);
        }
      }
    }
  }
});
