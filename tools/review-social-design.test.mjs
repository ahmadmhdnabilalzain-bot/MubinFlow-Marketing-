// Review of the social design step: screens are never cut or pushed off
// the canvas, right to left included, and a bad answer never crashes it.
import './lib/ts-load.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { wholeBand } from './lib/screen-bands.mjs';
import { wholeScreens } from './lib/social-layout-screens.mjs';
import { drawCover, wholeCover } from './lib/social-cover.mjs';
import { inStory } from './lib/social-scenes.mjs';
import { makeLayout } from './lib/social-layout.mjs';
import { standInPng } from './lib/social-pictures.mjs';

const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'review-design-'));
const card = (x, y, w, h, ink = '#222') => `<rect x="${x}" y="${y}" `
  + `width="${w}" height="${h}" rx="16" fill="#fff" stroke="#c9d1da" `
  + 'stroke-width="3"/>' + [0, 1, 2].map((i) => `<rect x="${x + 40}" `
    + `y="${y + 50 + i * 70}" width="${w * 0.5}" height="22" `
    + `fill="${ink}"/>`).join('');
const draw = async (name, inner, W = 1200, H = 900) => {
  const file = path.join(dir, `${name}.png`);
  await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" '
    + `width="${W}" height="${H}"><rect width="${W}" height="${H}" `
    + `fill="#f4f5f7"/>${inner}</svg>`)).png().toFile(file);
  return file;
};
const two = await draw('two', card(80, 100, 480, 300)
  + card(640, 100, 480, 300));
const shot = (box, y = 100, crop = [0.05, 0.09, 0.9, 0.38]) => ({
  mark: { corner: 'top-start', size: 40 },
  text: { box: { x: 72, y, w: 936, h: 300 } },
  picture: { source: 'screen:s', crop, box } });
const set = (frame, height, lang = 'en', screen = { id: 's', file: two }) =>
  wholeScreens({ v: 1, frames: [frame, frame] }, [screen], lang, height);

test('a crop asked for near the foot of a phone screen is settled by '
  + 'code, never sent back', async () => {
  const file = await draw('tail', card(80, 100, 1040, 300)
    + card(80, 600, 1040, 1700), 1200, 2400);
  const b = await wholeBand(file, { left: 0, top: 2100, width: 1200,
    height: 200 });
  assert.ok(b && b.top + b.height >= 2300, JSON.stringify(b));
});

test('a screen set above the words stays above them', async () => {
  const r = await set(shot({ x: 72, y: 180, w: 936, h: 500 }, 900), 1350);
  for (const f of r.doc.frames) {
    const { box } = f.picture;
    assert.ok(box.y + box.h <= f.text.box.y, JSON.stringify(box));
    assert.ok(box.w > 600, `crushed: ${JSON.stringify(box)}`);
  }
});

test('on a square carousel no screen leaves the canvas', async () => {
  const tall = await draw('square', card(80, 60, 1040, 780));
  const r = await set(shot({ x: 72, y: 500, w: 936, h: 500 }, 100,
    [0, 0, 1, 1]), 1080, 'en', { id: 's', file: tall });
  for (const { picture: { box } } of r.doc.frames) {
    assert.ok(box.y + box.h <= 1080, JSON.stringify(box));
  }
});

test('words moved under the wordmark stay inside the canvas', async () => {
  const f = shot({ x: 72, y: 700, w: 936, h: 200 }, 72);
  f.text.box.h = 900;
  const r = await set(f, 1080);
  for (const { text: { box } } of r.doc.frames) {
    assert.ok(box.y + box.h <= 1008, JSON.stringify(box));
  }
});

test('an Arabic screen is cropped whole where the renderer, which '
  + 'mirrors the crop, will look', async () => {
  const en = await draw('en', card(80, 100, 480, 300)
    + card(640, 100, 480, 600));
  const ar = await draw('ar', card(640, 100, 480, 300)
    + card(80, 100, 480, 600));
  const r = await set(shot({ x: 72, y: 600, w: 936, h: 560 }, 100,
    [0.05, 0.09, 0.44, 0.38]), 1350, 'ar',
  { id: 's', file: en, fileAr: ar });
  const [x, y, w, h] = r.doc.frames[0].picture.crop;
  const left = (1 - x - w) * 1200;
  assert.ok(left <= 641 && left + w * 1200 >= 1119, `${left} ${w}`);
  // the card asked for, not its taller neighbour
  assert.ok(y * 900 <= 101 && (y + h) * 900 >= 399
    && (y + h) * 900 < 500, `${y} ${h}`);
});

const screens = async (ink, name) => Promise.all(['a', 'b', 'c'].map(
  async (id) => ({ id, name: id, card: [0, 0.1, 1, 0.3],
    file: await draw(`${name}-${id}`, card(80, 200, 1040, 500), 1200, 2400),
    fileAr: await draw(`${name}-${id}-ar`, `<rect x="80" y="200" `
      + `width="1040" height="500" fill="${ink}"/>`, 1200, 2400),
    label: { en: 'Example', ar: 'مثال' } })));

test('an Arabic cover is drawn of the Arabic screens', async () => {
  const brand = { screens: await screens('#ff0000', 'cover') };
  const { bytes } = await drawCover('product: a, b, c', brand, 'ar');
  const { data } = await sharp(bytes).removeAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  let red = 0;
  for (let i = 0; i < data.length; i += 3) {
    if (data[i] > 200 && data[i + 1] < 40 && data[i + 2] < 40) red += 1;
  }
  assert.ok(red > 10_000, `${red}`);
});

test('a cover of screens is never turned over for Arabic', async () => {
  const { docPage } = await import(
    '../packages/social-templates/src/doc/page.ts');
  const photo = path.join(dir, 'art.png');
  fs.writeFileSync(photo, standInPng(16));
  const doc = wholeCover({ frames: [{ ground: 'dark',
    picture: { source: 'photo', box: { x: 0, y: 0, w: 1, h: 1 } },
    mark: { corner: 'top-start', size: 40 },
    text: { box: { x: 72, y: 72, w: 936, h: 300 }, stack: [] } }] },
  'product: a, b, c');
  const html = docPage({ frame: doc.frames[0], lang: 'ar', height: 1350,
    brand: { name: 'S', colours: { ground: '#000000', ink: '#ffffff',
      accent: '#ff0000' } }, copy: { headline: 'ع' }, photo });
  assert.doesNotMatch(html, /class=" ?flip"/);
});

test('a document with no list of frames is a fault, not a crash', () => {
  for (const doc of [{ v: 1 }, { v: 1, frames: {} },
    { v: 1, frames: [null] }]) {
    assert.doesNotThrow(() => wholeCover(inStory(doc), 'product: a, b, c'));
  }
});

test('a screen code cannot read stops the piece: it is never drawn with '
  + 'its cards cut', async () => {
  const whole = fs.readFileSync(await draw('ok', card(80, 100, 480, 300)));
  const file = path.join(dir, 'torn.png');
  fs.writeFileSync(file, whole.subarray(0, whole.length >> 1));
  const doc = { v: 1, frames: [{ ...shot({ x: 72, y: 600, w: 936,
    h: 500 }), ground: 'dark' }] };
  doc.frames[0].text.stack = [{ slot: 'headline', size: 100 }];
  await assert.rejects(makeLayout({ id: 'p1', w: { kind: 'post',
    picture: 'a desk', design: { copy: { en: { headline: 'One' } } } },
  art: standInPng(64), dir: path.join(dir, 'torn'), business: 'S',
  brief: { languages: ['en'], business: 'S' }, brand: { name: 'S', colours: {
    ground: '#10151c', ink: '#f4f6f8', accent: '#f7c948' },
  screens: [{ id: 's', file, shows: 'x' }] },
  designer: async () => JSON.stringify(doc) }), /png|read|load/i);
});
