// The phone crop of a screen: past the app's side and top bars, narrow
// enough to read.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { focusBox, focusScreens } from './lib/site-build/pages/focus.mjs';

const sharp = createRequire(new URL('../packages/asset-pipe/package.json',
  import.meta.url))('sharp');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'focus-'));

const rect = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" `
  + `height="${h}" fill="${c}"/>`;
async function screen(name, parts) {
  const file = path.join(dir, name);
  await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" '
    + `width="1440" height="900">${rect(0, 0, 1440, 900, '#f6f7f8')}${
      parts}</svg>`)).png().toFile(file);
  return file;
}
// a side menu of small words, the heading, and a large card under it
const menu = [1, 2, 3, 4].map((i) => rect(20, 80 * i, 90, 12, '#111'))
  .join('');
const card = rect(260, 220, 1000, 500, '#111');
// upright strokes, as a line of large letters is
const heading = Array.from({ length: 50 }, (_, i) => rect(300 + i * 8, 130,
  4, 32, '#111')).join('');

test('the crop starts at the screen heading, not the menu', async () => {
  const box = await focusBox(await screen('app.png', menu + heading + card));
  assert.ok(box.left >= 260 && box.left <= 300, `left ${box.left}`);
  assert.ok(box.top >= 90 && box.top <= 130, `top ${box.top}`);
  assert.ok(box.width <= 1440 * 0.4, `width ${box.width}`);
  assert.equal(box.height, Math.round(box.width * 0.75));
});

test('a screen with no heading is cut from its start', async () => {
  const box = await focusBox(await screen('blank.png', ''));
  assert.deepEqual([box.left, box.top], [0, 0]);
});

test('each screen asked for gets its crop beside the whole', async () => {
  await screen('a.png', menu + heading);
  const screens = { a: { src: 'a.png', w: 1440, h: 900 },
    b: { src: 'b.png' } };
  const out = await focusScreens(dir, screens, ['a', 'missing']);
  assert.equal(out.a.src, 'a.png');
  assert.equal(out.a.focus.src, 'a-focus.png');
  assert.ok(fs.existsSync(path.join(dir, 'a-focus.png')));
  assert.equal(out.b.focus, undefined);
});

test('the crop is cut from the filed screen, not a trimmed copy', async () => {
  await screen('w.png', menu + heading);
  await screen('w-cut.png', '');
  const out = await focusScreens(dir, { w: { src: 'w-cut.png' } }, ['w'],
    { w: { src: 'w.png' } });
  assert.equal(out.w.src, 'w-cut.png');
  assert.equal(out.w.focus.src, 'w-focus.png');
});

test('a tall outlined field is not taken for the heading', async () => {
  const field = '<rect x="300" y="300" width="600" height="46" fill="none" '
    + 'stroke="#111" stroke-width="2"/>';
  const box = await focusBox(await screen('f.png', heading + field));
  assert.ok(box.top <= 130, `top ${box.top}`);
});
