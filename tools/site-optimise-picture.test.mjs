// The hardening step writes a screen as a <picture> with AVIF and WebP in
// several widths and the PNG behind them. The budget reads it as a browser
// does: the fallback is not what loads. Without both, the PNG still counts.
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { optimisePictures } from './lib/site-images.mjs';
import { optimiseSite } from './lib/site-optimise.mjs';

const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');

/** A folder with one heavy PNG screen and a page that shows it. */
async function site() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'opt-'));
  const [width, height] = [900, 600];
  await sharp(crypto.randomBytes(width * height * 3), { raw: { width,
    height, channels: 3 } }).png().toFile(path.join(dir, 'screen.png'));
  const html = '<img src="/screen.png" width="900" height="600" alt="x">';
  const write = (body) => fs.writeFileSync(path.join(dir, 'index.html'), body);
  write(html);
  return { dir, html, write };
}
const png = (dir) => optimiseSite(dir).problems
  .filter((p) => p.includes('screen.png'));

test('a plain heavy PNG is refused', async () => {
  const { dir } = await site();
  assert.equal(png(dir).length, 2);
});

test('the hardened picture of the same screen passes', async () => {
  const { dir, html, write } = await site();
  write(await optimisePictures(dir, html));
  assert.match(fs.readFileSync(path.join(dir, 'index.html'), 'utf8'),
    /<source type="image\/avif" srcset="[^"]+480w/);
  assert.deepEqual(png(dir), []);
});

test('a source for some screens only does not excuse the PNG', async () => {
  const { dir, write } = await site();
  write('<picture><source media="(min-width: 900px)" type="image/webp" '
    + 'srcset="/a.webp"><img src="/screen.png" alt="x"></picture>');
  assert.equal(png(dir).length, 2);
});
