// The Arabic faces stay cut to the letters a UAE site writes, so an
// Arabic page paints with time to spare (W-GO-LIVE item 7).
import assert from 'node:assert';
import fs from 'node:fs';
import test from 'node:test';
import { WEIGHTS } from './lib/site-fonts.mjs';

const sizeOf = (n) => fs.statSync(new URL(`lib/site-fonts/${n}`,
  import.meta.url)).size;

test('each Arabic face stays under 24 KB', () => {
  for (const w of WEIGHTS) {
    const n = `ibm-plex-sans-arabic-arabic-${w}.woff2`;
    assert.ok(sizeOf(n) < 24_000, `${n}: ${sizeOf(n)} bytes`);
  }
});
