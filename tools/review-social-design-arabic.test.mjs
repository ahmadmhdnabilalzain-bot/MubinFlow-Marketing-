// Review: in a set of both languages the Arabic screen, whose rows stand
// taller, has a crop of its own and is never cut by the English one.
import './lib/ts-load.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { wholeScreens } from './lib/social-layout-screens.mjs';

const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'review-ar-'));
const draw = async (name, x, h) => {
  const file = path.join(dir, `${name}.png`);
  await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" '
    + 'width="1200" height="900"><rect width="1200" height="900" '
    + `fill="#f4f5f7"/><rect x="${x}" y="100" width="480" height="${h}" `
    + 'rx="16" fill="#fff" stroke="#c9d1da" stroke-width="3"/>'
    + `<rect x="${x + 40}" y="${h + 30}" width="240" height="22" `
    + 'fill="#222"/></svg>')).png().toFile(file);
  return file;
};

test('the Arabic screen of a two language set is whole too', async () => {
  const screen = { id: 's', file: await draw('en', 80, 300),
    fileAr: await draw('ar', 640, 420) };
  const frame = { mark: { corner: 'top-start', size: 40 },
    text: { box: { x: 72, y: 100, w: 936, h: 300 } },
    picture: { source: 'screen:s', crop: [0.05, 0.09, 0.44, 0.38],
      box: { x: 72, y: 600, w: 936, h: 560 } } };
  const r = await wholeScreens({ v: 1, frames: [frame] }, [screen], 'en',
    1350, ['en', 'ar']);
  const { picture } = r.doc.frames[0];
  const [, y, w, h] = picture.ar.crop;
  assert.ok((y + h) * 900 >= 519, `${(y + h) * 900}`);
  const shape = (w * 1200) / (h * 900);
  assert.ok(Math.abs(picture.ar.box.w / picture.ar.box.h - shape) < 0.03);
  const { docPage } = await import(
    '../packages/social-templates/src/doc/page.ts');
  const html = docPage({ frame: { ...r.doc.frames[0], ground: 'dark',
    text: { ...frame.text, stack: [] } }, lang: 'ar', height: 1350,
  brand: { name: 'S', colours: { ground: '#000000', ink: '#ffffff',
    accent: '#ff0000' } }, copy: { headline: 'ع' }, screens: [screen] });
  assert.match(html, new RegExp(`height:${picture.ar.box.h}px`));
});
