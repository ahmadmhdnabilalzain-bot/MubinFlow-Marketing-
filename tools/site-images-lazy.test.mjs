// A picture the page asked to load lazily stays lazy below the first
// screen, inside a block too: only the first-screen picture loads at once.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { optimisePictures } from './lib/site-images.mjs';

const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');

test('lazy stays lazy below the fold, inside a block', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lazy-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  await sharp({ create: { width: 64, height: 40, channels: 3,
    background: '#000' } }).png().toFile(path.join(dir, 'a.png'));
  const html = '<div data-mf-block="x"><img loading="lazy" src="/a.png" '
    + 'alt=""></div>';
  const at = (top) => optimisePictures(dir, html,
    { '/a.png': { top, fold: 900, area: 1, mount: true } });
  assert.match(await at(2000), /loading="lazy"/);
  assert.doesNotMatch(await at(100), /loading="lazy"/);
});
