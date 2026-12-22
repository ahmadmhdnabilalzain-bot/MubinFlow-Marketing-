// A crop never slices a card (22 December): each edge moves to the
// nearest empty place of the real picture, or the crop is refused.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { oneCard, wholeCrop } from './lib/whole-crop.mjs';
import { wholeBand } from './lib/screen-bands.mjs';
import { wholeScreens, withScreens } from './lib/social-layout-screens.mjs';

const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'crop-'));
const card = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" `
  + `height="${h}" rx="16" fill="#fff" stroke="#e4e7ec" stroke-width="2"/>`
  + [0, 1, 2].map((i) => `<rect x="${x + 40}" y="${y + 50 + i * 70}" `
    + `width="${w * 0.5}" height="22" fill="#222"/>`).join('');
const draw = async (name, inner, H = 900) => {
  const file = path.join(dir, `${name}.png`);
  await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" '
    + `width="1200" height="${H}"><rect width="1200" height="${H}" `
    + `fill="#f4f5f7"/>${inner}</svg>`)).png().toFile(file);
  return file;
};
const two = await draw('two', card(80, 100, 480, 300)
  + card(640, 100, 480, 300));

test('a crop that slices the foot of two cards shows them whole',
  async () => {
    const b = await wholeCrop(two, { left: 60, top: 80, width: 1080,
      height: 180 });
    assert.ok(b.top < 100 && b.top + b.height > 400, JSON.stringify(b));
    assert.ok(b.left < 80 && b.left + b.width > 1120, JSON.stringify(b));
  });

test('a crop inside one card keeps its lines whole and off its neighbour',
  async () => {
    const b = await wholeCrop(two, { left: 100, top: 120, width: 420,
      height: 240 });
    assert.ok(b.left < 120 && b.left + b.width > 360
      && b.left + b.width < 640, JSON.stringify(b));
  });

test('planted: a picture with no empty place gives no crop', async () => {
  const lines = Array.from({ length: 90 }, (_x, i) =>
    `<rect x="${i * 13}" width="6" height="900" fill="#333"/>`
    + `<rect y="${i * 10}" width="1200" height="4" fill="#777"/>`).join('');
  assert.equal(await wholeCrop(await draw('full', lines), { left: 300,
    top: 300, width: 120, height: 90 }), null);
});

const frame = (crop, box) => ({ v: 1, frames: [{ text: { box: { x: 72,
  y: 100, w: 936, h: 300 } }, picture: { source: 'screen:s', crop,
  box } }] });
const screens = [{ id: 's', file: two }];

test('the box takes the shape of the whole cards and keeps its top',
  async () => {
    const r = await wholeScreens(frame([0.05, 0.09, 0.9, 0.2], { x: 72,
      y: 600, w: 936, h: 330 }), screens, 'en');
    const { box, crop } = r.doc.frames[0].picture;
    assert.deepEqual(r.faults, []);
    assert.equal(box.y, 600);
    const shape = (crop[2] * 1200) / (crop[3] * 900);
    assert.ok(Math.abs(box.w / box.h - shape) < 0.02);
  });

test('a box too shallow for the whole cards goes back with the shape',
  async () => {
    const r = await wholeScreens(frame([0.05, 0.09, 0.9, 0.2], { x: 72,
      y: 600, w: 936, h: 90 }), screens, 'en');
    assert.match(r.faults.join(), /give a box of that shape, about 936 x/);
  });

test('a small card is never enlarged until it reads soft', async () => {
  const r = await wholeScreens(frame([0.05, 0.09, 0.44, 0.38], { x: 72,
    y: 600, w: 936, h: 640 }), screens, 'en');
  const { box, crop } = r.doc.frames[0].picture;
  assert.ok(box.w / (crop[2] * 1200) <= 1.3, JSON.stringify(box));
  assert.deepEqual(r.faults, []);
});

test('one card is cropped to its own edge and keeps its corners; two '
  + 'cards keep the page between them', async () => {
  const one = await oneCard(two, { left: 48, top: 68, width: 544,
    height: 364 });
  assert.ok(Math.abs(one.left - 79) < 3 && Math.abs(one.width - 482) < 4,
    JSON.stringify(one));
  assert.ok(one.radius > 6 && one.radius < 24, `${one.radius}`);
  assert.equal(await oneCard(two, { left: 48, top: 68, width: 1104,
    height: 364 }), null);
});

test('the screens of a set stand on one grid, edge to edge with the words',
  async () => {
    const one = frame([0.05, 0.09, 0.9, 0.38], { x: 72, y: 600, w: 936,
      h: 330 }).frames[0];
    const off = { ...one, text: { box: { x: 90, y: 60, w: 700, h: 200 } },
      picture: { ...one.picture, box: { x: 200, y: 480, w: 500, h: 300 } } };
    const r = await wholeScreens({ v: 1, frames: [one, off] }, screens,
      'en');
    const [a, b] = r.doc.frames;
    assert.deepEqual(a.picture.box, b.picture.box);
    assert.deepEqual(a.text.box, b.text.box);
  });

test('a list too tall for its box ends between two of its rows',
  async () => {
    const list = await draw('list', '<rect x="80" y="60" width="1040" '
      + 'height="800" rx="16" fill="#fff" stroke="#e4e7ec" '
      + 'stroke-width="2"/>' + [0, 1, 2, 3].map((i) => `<rect x="110" y="${
        100 + i * 200}" width="300" height="24" fill="#222"/><rect x="80" `
        + `y="${240 + i * 200}" width="1040" height="2" fill="#dde1e6"/>`)
      .join(''), 2400);
    const r = await wholeScreens({ v: 1, frames: [0, 1].map(() => frame(
      [0.05, 0.02, 0.55, 0.33], { x: 72, y: 588, w: 936, h: 600 })
      .frames[0]) }, [{ id: 's', file: list }], 'en');
    const { crop, box } = r.doc.frames[0].picture;
    const foot = (crop[1] + crop[3]) * 2400;
    assert.ok(Math.abs(foot - 640) < 12, `${foot}`);
    assert.ok(box.w === 936, `${box.w}`);
  });

test('planted: words alone in a set of screens go back; the writer is '
  + 'told which screens there are', async () => {
  const f = frame([0.05, 0.09, 0.9, 0.38], { x: 72, y: 600, w: 936,
    h: 400 }).frames[0];
  const r = await wholeScreens({ v: 1, frames: [f, f, { text: f.text }] },
    screens, 'en');
  assert.match(r.faults.join(), /frames\[2\] is without a picture/);
  assert.deepEqual(withScreens({ a: 1 }, { screens: [{ id: 's',
    shows: 'x' }] }),
    { a: 1, productScreens: ['s: x'] });
});

test('a part of a phone screen never ends on a heading with nothing '
  + 'under it', async () => {
  const card = (y) => `<rect x="80" y="${y}" width="1040" height="300" `
    + 'rx="16" fill="#fff" stroke="#c9d1da" stroke-width="3"/>';
  const file = await draw('headed', card(100) + '<rect x="80" y="480" '
    + 'width="300" height="40" fill="#222"/>' + card(600), 2400);
  const box = { left: 0, top: 60, width: 1200, height: 480 };
  const b = await wholeBand(file, box);
  assert.ok(b.top + b.height < 480, JSON.stringify(b));
});

test('a phone screen is never cut along the edge of a field', async () => {
  const file = await draw('field', '<rect x="80" y="100" width="1040" '
    + 'height="140" rx="30" fill="#fff" stroke="#667085" '
    + 'stroke-width="3"/><rect x="60" y="60" width="1080" height="900" '
    + 'fill="none" stroke="#c9d1da" stroke-width="3"/>', 2400);
  const b = await wholeBand(file, { left: 0, top: 100, width: 1200,
    height: 140 });
  assert.ok(b.top < 60 && b.top + b.height > 960, JSON.stringify(b));
});
