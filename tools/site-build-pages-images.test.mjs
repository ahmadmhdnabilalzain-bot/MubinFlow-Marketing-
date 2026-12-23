// A panel that says how wide it shows gets a copy that size, not one the
// width of the page: fewer bytes, the same sharpness on screen.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { optimisePictures } from './lib/site-images.mjs';
import { desk } from './lib/site-build/pages/opening.mjs';

const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');

async function made(attrs) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sizes-'));
  await sharp({ create: { width: 1000, height: 600, channels: 3,
    background: '#123' } }).png().toFile(path.join(dir, 'a.png'));
  return optimisePictures(dir, `<img src="/a.png" width="1000" `
    + `height="600" alt="x"${attrs}>`);
}

test('a stated display width is used for every source', async () => {
  const html = await made(' data-sizes="60vw"');
  assert.equal(html.split('sizes="60vw"').length - 1, 3);
  assert.doesNotMatch(html, /data-sizes|100vw/);
});

test('without one the picture is sized as before', async () => {
  assert.match(await made(''), /sizes="\(max-width: 1000px\) 100vw/);
});

test('each desk panel states the width it shows at', () => {
  const screens = Object.fromEntries(['a', 'b', 'c'].map((id) => [id,
    { src: `assets/${id}.png`, w: 1000, h: 600 }]));
  const html = desk({ p: { name: 'P', live: { en: 'Live' },
    note: { en: 'n' } }, lead: [{ k: 'h1', t: 'T' }], lang: 'en',
  ctx: { screens }, acts: '', ids: ['a', 'b', 'c'] });
  assert.deepEqual([...html.matchAll(/data-sizes="([^"]+)"/g)]
    .map((m) => m[1].split(', ')[0].split(' ').at(-1)),
  ['100vw', '60vw', '1px']);
});
