import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { framed, MARGIN } from './lib/site-build/framed.mjs';

const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');

// two lines of ink on a ground, off centre and touching the left edge
const screen = () => sharp({ create: { width: 400, height: 300,
  channels: 3, background: '#f5f6f8' } }).composite([
  { input: { create: { width: 300, height: 20, channels: 3,
    background: '#111111' } }, left: 0, top: 30 },
  { input: { create: { width: 200, height: 20, channels: 3,
    background: '#111111' } }, left: 0, top: 120 }]).png();

test('a crop keeps one margin on all sides and cuts no line', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'framed-'));
  const [from, to] = [path.join(dir, 'a.png'), path.join(dir, 'b.png')];
  await screen().toFile(from);
  const size = await framed(from, to);
  const pad = Math.round(300 * MARGIN);
  assert.deepEqual(size, { w: 300 + 2 * pad, h: 110 + 2 * pad });
  const { info } = await sharp(to).trim().toBuffer(
    { resolveWithObject: true });
  assert.deepEqual([-info.trimOffsetLeft, -info.trimOffsetTop,
    info.width, info.height], [pad, pad, 300, 110]);
});
