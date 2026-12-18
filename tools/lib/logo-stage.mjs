// The HorizonX logo page's stage (the soft grey panel that shows the
// lockup) cut out of a held desktop capture, so a pair is judged on the
// logo and not on the page around it. The panel is found by colour, as
// its place changes with the length of the page's text.
import fs from 'node:fs';
import { createRequire } from 'node:module';

const req = createRequire(new URL(
  '../../packages/logo-library/package.json', import.meta.url));
const canvasLib = () => req('@napi-rs/canvas');

const grey = (d, w, x, y) => {
  const i = (y * w + x) * 4;
  const r = d[i], g = d[i + 1], b = d[i + 2];
  return Math.abs(r - g) < 3 && Math.abs(g - b) < 3 && r >= 236 && r <= 248;
};

/** The panel's box {x, y, w, h} in a capture's pixels, or null. */
export function stageBox(d, w, h) {
  let seed = null;
  for (const y of [h * 0.55, h * 0.5, h * 0.6, h * 0.45]) {
    for (let x = Math.floor(w * 0.06); x < w * 0.6 && !seed; x += 6) {
      if (grey(d, w, x, Math.floor(y)) && grey(d, w, x + 4, Math.floor(y))
        && grey(d, w, x, Math.floor(y) - 6)) seed = [x, Math.floor(y)];
    }
    if (seed) break;
  }
  if (!seed) return null;
  let top = seed[1];
  while (top > 0 && grey(d, w, seed[0], top - 1)) top--;
  const row = top + 8;
  let left = seed[0], right = seed[0];
  while (left > 0 && grey(d, w, left - 1, row)) left--;
  while (right < w - 1 && grey(d, w, right + 1, row)) right++;
  let bottom = top + 8;
  while (bottom < h - 1 && grey(d, w, right - 12, bottom + 1)) bottom++;
  return { x: left, y: top, w: right - left + 1, h: bottom - top + 1 };
}

/** The stage of a capture as png bytes, resized to `to` {w, h}. */
export async function stagePng(file, to) {
  const { createCanvas, loadImage } = canvasLib();
  const img = await loadImage(fs.readFileSync(file));
  const src = createCanvas(img.width, img.height);
  const g = src.getContext('2d');
  g.drawImage(img, 0, 0);
  const px = g.getImageData(0, 0, img.width, img.height).data;
  const box = stageBox(px, img.width, img.height);
  if (!box || box.w < 300 || box.h < 150) {
    throw new Error(`${file}: no logo stage found in the capture`);
  }
  const out = createCanvas(to.w, to.h);
  out.getContext('2d').drawImage(img, box.x, box.y, box.w, box.h, 0, 0,
    to.w, to.h);
  return { png: out.toBuffer('image/png'), box };
}
