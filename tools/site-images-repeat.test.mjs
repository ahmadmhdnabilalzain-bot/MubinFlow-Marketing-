import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { optimisePictures } from './lib/site-images.mjs';

const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');

test('a picture shown again further down stays lazy', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'img-'));
  await sharp({ create: { width: 64, height: 40, channels: 3,
    background: '#123456' } }).png().toFile(path.join(dir, 'a.png'));
  const html = '<img src="a.png" alt=""><img src="a.png" alt="" '
    + 'loading="lazy">';
  const out = await optimisePictures(dir, html,
    { 'a.png': { top: 10, fold: 900, area: 1 } });
  const [first, again] = out.match(/<img[^>]*>/g);
  assert.ok(!first.includes('loading='));
  assert.ok(again.includes('loading="lazy"'));
});
