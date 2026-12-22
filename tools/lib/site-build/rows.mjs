// The crops a home tour shows. `row` ends a screen on a whole card or
// row; `near` is a phone's readable detail: a box whose four sides cross
// nothing, so no word, card or button is ever cut.
import path from 'node:path';
import { createRequire } from 'node:module';

const sharp = createRequire(new URL('../../../packages/asset-pipe/'
  + 'package.json', import.meta.url))('sharp');
const SCAN = 800;
// card borders on app screens are faint: a small step counts
const EDGE = 3;
// how far ink keeps an edge away: across, wider than a word space
const AWAY = [3, 3];
// a box with less ink than this share of it says nothing
const SAYS = 0.012;
const WIDTHS = [0.36, 0.66];
const TALL = [0.45, 1.05];
const STEP = 4;

async function scan(file) {
  const { data, info } = await sharp(file).resize({ width: SCAN })
    .grayscale().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const ink = new Uint8Array(W * H);
  for (let y = 1; y < H; y += 1) {
    for (let x = 1; x < W; x += 1) {
      const v = data[y * W + x];
      ink[y * W + x] = Math.abs(v - data[y * W + x - 1]) > EDGE
        || Math.abs(v - data[(y - 1) * W + x]) > EDGE ? 1 : 0;
    }
  }
  return { W, H, ink };
}

/** Ink counts left of and above each point: any box sums in one step. */
function sums({ W, H, ink }) {
  const s = new Int32Array((W + 1) * (H + 1));
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      s[(y + 1) * (W + 1) + x + 1] = ink[y * W + x] + s[y * (W + 1) + x + 1]
        + s[(y + 1) * (W + 1) + x] - s[y * (W + 1) + x];
    }
  }
  const clamp = (v, most) => Math.max(0, Math.min(most, v));
  return (x0, y0, x1, y1) => {
    const [a, b] = [clamp(x0, W), clamp(y0, H)];
    const [c, d] = [clamp(x1, W), clamp(y1, H)];
    return s[d * (W + 1) + c] - s[b * (W + 1) + c] - s[d * (W + 1) + a]
      + s[b * (W + 1) + a];
  };
}

/** The longest run of ink along row `y`. */
function longest({ W, ink }, y) {
  let [best, run] = [0, 0];
  for (let x = 0; x < W; x += 1) {
    run = ink[y * W + x] ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
}

/** The first and end rows of a screen that ends on a whole card: cut
 * under the lowest wide edge that has clear ground below it. A screen
 * with no such row is whole. */
export function rowsOf(img) {
  const { W, H } = img;
  const box = sums(img);
  const clear = (y) => y >= 0 && y < H && box(0, y, W, y + 1) === 0;
  let top = 0;
  for (let y = 1; y < H * 0.04; y += 1) {
    if (!clear(y) && clear(y + 1) && clear(y + 2) && clear(y + 3)) {
      top = y + 2;
    }
  }
  if (clear(H - 1) && clear(H - 2)) return [top, H];
  for (let y = H - 3; y > H * 0.35; y -= 1) {
    if (clear(y - 1) || !clear(y) || !clear(y + 1) || !clear(y + 2)) continue;
    if (longest(img, y - 1) < W * 0.2) continue;
    let end = y;
    while (end < y + W * 0.02 && clear(end + 1)) end += 1;
    return [top, end];
  }
  return [top, H];
}

/** Whether nothing comes near the line, across or down. */
const free = (box, x0, y0, x1, y1) => box(x0 - AWAY[0], y0 - AWAY[1],
  x1 + AWAY[0], y1 + AWAY[1]) === 0;

/** The best box between two clear columns: most content for its width. */
function between(box, H, x0, x1, best) {
  const w = x1 - x0;
  const rows = [];
  for (let y = AWAY[1]; y < H - AWAY[1]; y += STEP) {
    if (free(box, x0, y, x1, y + 1)) rows.push(y);
  }
  let found = best;
  for (const y0 of rows) {
    for (const y1 of rows) {
      const h = y1 - y0;
      if (h < w * TALL[0] || h > w * TALL[1]) continue;
      // nearer the top wins among equals: a screen opens on its heading
      const ink = box(x0, y0, x1, y1);
      if (ink < w * h * SAYS) continue;
      const score = (ink / w) * (1 - y0 / (H * 3));
      if (found && score <= found.score) continue;
      if (!free(box, x0, y0, x0 + 1, y1) || !free(box, x1, y0, x1 + 1, y1)) {
        continue;
      }
      found = { x0, y0, x1, y1, score };
    }
  }
  return found;
}

/** A phone's detail: { x0, y0, x1, y1 } in scan pixels, or null. */
export function nearOf(img) {
  const { W, H } = img;
  const box = sums(img);
  let best = null;
  for (let x0 = AWAY[0]; x0 < W * 0.6; x0 += STEP) {
    for (let w = W * WIDTHS[0]; w <= W * WIDTHS[1]; w += 2) {
      const x1 = Math.round(x0 + w);
      if (x1 < W - AWAY[0]) best = between(box, H, x0, x1, best);
    }
  }
  return best;
}

async function cut(out, from, tag, area) {
  const src = from.replace(/(-cut)?\.\w+$/, `${tag}.webp`);
  await sharp(path.join(out, from)).extract(area)
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 90 }).toFile(path.join(out, src));
  const k = Math.min(1, 1600 / area.width);
  return { src, w: Math.round(area.width * k),
    h: Math.round(area.height * k) };
}

/** `screens` with `row` and, where one is clean, `near` on each of
 * `ids`. */
export async function rowScreens(out, screens, ids) {
  const all = { ...screens };
  for (const id of ids) {
    if (!all[id]) continue;
    const from = all[id].src;
    const file = path.join(out, from);
    const img = await scan(file);
    const { width: W, height: H } = await sharp(file).metadata();
    const k = W / img.W;
    const at = (v, most) => Math.min(most, Math.round(v * k));
    const area = (x0, y0, x1, y1) => ({ left: at(x0, W - 1),
      top: at(y0, H - 1), width: at(x1, W) - at(x0, W - 1),
      height: at(y1, H) - at(y0, H - 1) });
    const [top, end] = rowsOf(img);
    const row = await cut(out, from, '-row', area(0, top, img.W, end));
    const box = nearOf(img);
    all[id] = { ...all[id], row, ...(box ? { near: await cut(out, from,
      '-near', area(box.x0, box.y0, box.x1, box.y1)) } : {}) };
  }
  return all;
}
