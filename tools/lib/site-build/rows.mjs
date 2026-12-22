// Crops that end between things, never through them: a box is taken
// only where its edges cross no ink. Two kinds: a screen ending on a
// whole row, and a readable detail of whole cards and lines. The home
// tours and the inner pages both take these.
import { createRequire } from 'node:module';
import { contentBox } from './crop.mjs';

const sharp = createRequire(new URL('../../../packages/asset-pipe/'
  + 'package.json', import.meta.url))('sharp');
const SCAN = 720;
// card borders on app screens are faint: a small step counts
const EDGE = 3;
// a last block this low is a heading left without what it heads
const ORPHAN = 14;
// a crop under this part of the height asked for shows too little
const LEAST = 0.4;

/** How much ink any box of the screen holds, by a running sum. */
async function inkOf(file) {
  const { data, info } = await sharp(file).resize({ width: SCAN })
    .grayscale().raw().toBuffer({ resolveWithObject: true });
  const [W, H] = [info.width, info.height];
  const sum = new Int32Array((W + 1) * (H + 1));
  const step = (v, at) => Math.abs(v - data[at]) > EDGE;
  for (let y = 0; y < H; y++) {
    let row = 0;
    for (let x = 0; x < W; x++) {
      const v = data[y * W + x];
      if ((x && step(v, y * W + x - 1)) || (y && step(v, y * W - W + x))) {
        row++;
      }
      sum[(y + 1) * (W + 1) + x + 1] = sum[y * (W + 1) + x + 1] + row;
    }
  }
  const at = (x, y) => sum[y * (W + 1) + x];
  const ink = (x0, y0, x1, y1) => at(x1, y1) - at(x1, y0) - at(x0, y1)
    + at(x0, y0);
  return { W, H, ink };
}

/** Whether a box may end at row `y`: nothing crosses, and what stands
 * last above it is more than a heading. */
function ends({ ink }, x0, x1, top, y) {
  if (ink(x0, y - 2, x1, y)) return false;
  let at = y - 2;
  while (at > top && !ink(x0, at - 1, x1, at)) at--;
  let from = at;
  while (from > top && ink(x0, from - 1, x1, from)) from--;
  return at - from >= ORPHAN;
}

/** Every row a box from column x0 to x1 could start or end between. */
function rowsOf({ H, ink }, x0, x1) {
  const out = [];
  for (let y = Math.round(H * 0.08); y < H - 2; y++) {
    if (!ink(x0, y, x1, y + 2)) out.push(y);
  }
  return out;
}

/** Dense and large on a phone: ink wanted, width, odd shapes and a
 * start far from the screen's opening held against a box. */
const score = (img, b) => img.ink(b.x0, b.y0, b.x0 + b.w, b.y0 + b.h)
  / (b.w * b.h) * 4 - (b.w / img.W) * 3
  - Math.abs(b.h / b.w - 0.8) * 0.3 - (b.y0 / img.H) * 0.5
  - (b.x0 / img.W) * 0.3;

/** The boxes of one pair of columns, each given to `take`. */
function boxes(img, x0, w, take) {
  const rows = rowsOf(img, x0, x0 + w);
  const starts = rows.filter((y, i) => y >= img.from && y <= img.H * 0.45
    && rows[i + 1] !== y + 1);
  for (const y0 of starts) {
    for (const row of rows) {
      const [y1, h] = [row + 2, row + 2 - y0];
      if (h < w * 0.45 || h > w * 1.05) continue;
      if (img.ink(x0, y0, x0 + 2, y1) || img.ink(x0 + w - 2, y0, x0 + w, y1)
        || !ends(img, x0, x0 + w, y0, y1)) continue;
      take({ x0, y0, w, h });
    }
  }
}

const scaled = async (file, img, b) => {
  const k = (await sharp(file).metadata()).width / img.W;
  return { left: Math.round(b.x0 * k), top: Math.round(b.y0 * k),
    width: Math.floor(b.w * k), height: Math.floor(b.h * k) };
};

/** The best clean box starting no higher than row `from`. */
function bestBox(img, from) {
  let best = null;
  const take = (b) => {
    const n = score(img, b);
    if (!best || n > best.n) best = { ...b, n };
  };
  for (let x0 = 0; x0 < img.W * 0.6; x0 += 2) {
    for (let w = Math.round(img.W * 0.28); w <= img.W * 0.56
      && x0 + w <= img.W; w += 3) boxes({ ...img, from }, x0, w, take);
  }
  return best;
}

/** The part of a screen a phone reads, or null where no box is clean.
 * Over the screen's own heading is the app's top bar, so a box starts
 * there or below, unless nothing there is clean. */
export async function detailBox(file, heading = 0) {
  const img = await inkOf(file);
  const k = img.W / (await sharp(file).metadata()).width;
  const best = bestBox(img, heading * k - img.H * 0.06) ?? bestBox(img, 0);
  return best && scaled(file, img, best);
}

/** The screen's content, no taller than `shape` times its width, ending
 * on the last clean row; null where there is none. */
export async function rowsBox(file, shape) {
  const img = await inkOf(file);
  const { width: W, height: H } = await sharp(file).metadata();
  const c = await contentBox(file) ?? { left: 0, top: 0, width: W };
  const k = W / img.W;
  const [x0, x1] = [Math.round(c.left / k),
    Math.min(img.W, Math.round((c.left + c.width) / k))];
  const top = Math.round(c.top / k);
  // an app's whole frame that fits is left as captured: its side bar
  // leaves no clean row, and its end is the screen's own
  if (c.width === W && H <= W * shape + 2) return null;
  let y = Math.min(img.H, Math.round(top + (x1 - x0) * shape));
  while (y > top + ORPHAN && !ends(img, x0, x1, top, y)) y--;
  // a sliver is a heading with what it heads cut away
  if (y <= top + ORPHAN || y - top < (x1 - x0) * shape * LEAST) return null;
  return { left: c.left, top: c.top, width: c.width,
    height: Math.min(H - c.top, Math.round((y - top) * k)) };
}
