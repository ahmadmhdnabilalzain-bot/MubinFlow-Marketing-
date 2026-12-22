// The inner pages' crops end between things, never through them, and
// each page is set on flat ground with one hairline.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { detailBox, rowsBox } from './lib/site-build/pages/rows.mjs';
import { panel, whole } from './lib/site-build/pages/panel.mjs';

const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rows-'));
const rect = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" `
  + `height="${h}" fill="${c}"/>`;
// two cards side by side over a row that the capture cuts short
const CARDS = [[150, 200], [750, 200], [150, 500], [750, 500]];
const screen = async () => {
  const file = path.join(dir, 's.png');
  const cards = CARDS.map(([x, y]) => rect(x, y, 540, 240, '#888'))
    .join('') + rect(150, 790, 1140, 200, '#888');
  await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" '
    + `width="1440" height="1000">${rect(0, 0, 1440, 1000, '#f6f7f8')}${
      cards}</svg>`)).png().toFile(file);
  return file;
};
const cutsNone = (box) => CARDS.every(([x, y]) => {
  const out = box.left >= x + 540 || box.left + box.width <= x
    || box.top >= y + 240 || box.top + box.height <= y;
  const inside = x >= box.left && x + 540 <= box.left + box.width
    && y >= box.top && y + 240 <= box.top + box.height;
  return out || inside;
});

test('a screen ends on a whole row', async () => {
  const box = await rowsBox(await screen(), 0.625);
  const end = box.top + box.height;
  assert.ok(end >= 740 && end <= 795, `ends at ${end}`);
});

test('a phone\'s detail holds whole cards only', async () => {
  const box = await detailBox(await screen());
  assert.ok(box, 'a box');
  assert.ok(cutsNone(box), JSON.stringify(box));
});

test('a panel takes the clean crops and drops the far-side fade', () => {
  const s = { src: 'a.png', w: 10, h: 10, rows: { src: 'a-rows.png', w: 9,
    h: 5 }, detail: { src: 'a-detail.png', w: 4, h: 3,
    webp: { src: 'a-detail.webp', w: 4 } }, webp: [] };
  const html = panel(whole(s), 'x', '', { crop: true });
  assert.match(html, /pp-panel x pp-clean/);
  assert.match(html, /<img src="a-rows\.png" width="9" height="5"/);
  assert.match(html, /width="4" height="3"[^>]*a-detail\.webp/);
});

test('no inner page draws a reflection, a glow or a haze band', () => {
  const at = new URL('./lib/site-build/pages/', import.meta.url);
  for (const f of fs.readdirSync(at).filter((n) => n.endsWith('.css'))) {
    assert.doesNotMatch(fs.readFileSync(new URL(f, at), 'utf8'),
      /box-reflect|radial-gradient|linear-gradient/, f);
  }
  assert.match(fs.readFileSync(new URL('frame.css', at), 'utf8'),
    /--line:#5b6471/);
});
