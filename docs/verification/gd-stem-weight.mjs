// Outline a word in a repository font and measure the stem of its first
// letter, in pixels, at two print sizes.
// Run: node docs/verification/gd-stem-weight.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';

const need = createRequire(new URL(
  '../../packages/vector-kit/package.json', import.meta.url));
const opentype = need('opentype.js');
const { createCanvas } = need('@napi-rs/canvas');

const FONT = 'packages/logo-library/fonts/Poppins-Bold.ttf';
const WORD = 'limit';
const DPI = 300;
const font = opentype.parse(new Uint8Array(fs.readFileSync(
  new URL(`../../${FONT}`, import.meta.url))).buffer);
const cap = font.tables.os2.sCapHeight / font.unitsPerEm;
console.log(`font ${FONT}\nword ${WORD}, ${DPI} dpi`);

for (const mm of [6, 60]) {
  const capPx = mm / 25.4 * DPI;
  const size = capPx / cap;
  const base = Math.ceil(size);
  const path = font.getPath(WORD, 10, base, size);
  const box = path.getBoundingBox();
  const canvas = createCanvas(Math.ceil(box.x2) + 10, base + 20);
  const ctx = canvas.getContext('2d');
  path.fill = '#000';
  path.draw(ctx);
  const y = Math.round(base - capPx / 2);
  const row = ctx.getImageData(0, y, canvas.width, 1).data;
  const dark = (x) => row[x * 4 + 3] >= 128;
  let start = 0;
  while (!dark(start)) start += 1;
  let end = start;
  while (dark(end)) end += 1;
  const px = end - start;
  console.log(`cap height ${mm} mm: stem ${px} px = `
    + `${(px / DPI * 25.4).toFixed(2)} mm, `
    + `stem/cap ${(px / capPx).toFixed(3)}, `
    + `word width ${((box.x2 - box.x1) / DPI * 25.4).toFixed(1)} mm`);
}
