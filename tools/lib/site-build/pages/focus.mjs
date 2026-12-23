// The part of an app screen a phone can read: from the screen's own
// heading, a little over a third of the width.
import path from 'node:path';
import { createRequire } from 'node:module';
import { framed } from '../framed.mjs';
import { detailBox, rowsBox } from '../rows.mjs';

const sharp = createRequire(new URL('../../../../packages/asset-pipe/'
  + 'package.json', import.meta.url))('sharp');
const SCAN = 720;
const INK = 20;
const JOIN = 7;
const TALL = [10, 21];
// a line of letters fills its box; a card or a field is only its outline
const FILLED = 0.3;
const PART = 0.36;
const SHAPE = 0.75;
const PAD = 8;

async function grey(file) {
  const { data, info } = await sharp(file).resize({ width: SCAN })
    .grayscale().raw().toBuffer({ resolveWithObject: true });
  return { W: info.width, H: info.height,
    at: (x, y) => data[y * info.width + x] };
}

/** Where a pixel differs sharply from the one before or above it,
 * joined along the row so the letters of a line become one shape. */
function marks({ W, H, at }) {
  const on = new Uint8Array(W * H);
  for (let y = 1; y < H; y++) {
    for (let x = 1; x < W; x++) {
      const v = at(x, y);
      if (Math.abs(v - at(x - 1, y)) <= INK
        && Math.abs(v - at(x, y - 1)) <= INK) continue;
      on.fill(1, y * W + x, y * W + Math.min(W, x + JOIN));
    }
  }
  return on;
}

/** The box of the shape at `start`, which is wiped as it is walked. */
function shape(on, W, start) {
  const box = { x0: W, y0: Infinity, x1: 0, y1: 0, n: 0 };
  const todo = [start];
  on[start] = 0;
  while (todo.length) {
    const i = todo.pop();
    const [x, y] = [i % W, Math.floor(i / W)];
    box.n++;
    box.x0 = Math.min(box.x0, x);
    box.x1 = Math.max(box.x1, x);
    box.y0 = Math.min(box.y0, y);
    box.y1 = Math.max(box.y1, y);
    for (const n of [i - 1, i + 1, i - W, i + W]) {
      if (!on[n]) continue;
      on[n] = 0;
      todo.push(n);
    }
  }
  return box;
}

/** Shaped like a heading: a line of large text under the top bar. */
const isHeading = ({ x0, x1, y0, y1, n }, H) => {
  const h = y1 - y0 + 1;
  return h >= TALL[0] && h <= TALL[1] && x1 - x0 > h * 2
    && n > (x1 - x0 + 1) * h * FILLED && y0 > H * 0.09 && y0 < H * 0.6;
};

/** The screen's heading: the tallest such line, the higher of equals. */
function heading(img) {
  const on = marks(img);
  let best = null;
  for (let i = 0; i < on.length; i++) {
    if (!on[i]) continue;
    const box = shape(on, img.W, i);
    if (!isHeading(box, img.H)) continue;
    if (!best || box.y1 - box.y0 > best.y1 - best.y0 + 1) best = box;
  }
  return best ?? { x0: 0, y0: 0 };
}

const mirrored = ({ W, H, at }) => ({ W, H,
  at: (x, y) => at(W - 1 - x, y) });

/** The crop of `file`, in its own pixels. A screen read right to left
 * (`rtl`) is cut from its right side. */
export async function focusBox(file, rtl = false) {
  const seen = await grey(file);
  const img = rtl ? mirrored(seen) : seen;
  const { x0, y0 } = heading(img);
  const { width: W, height: H } = await sharp(file).metadata();
  const k = W / img.W;
  const width = Math.round(W * PART);
  const height = Math.round(width * SHAPE);
  const at = (v, most) => Math.min(Math.round(Math.max(0, v - PAD) * k),
    most);
  const near = at(x0, W - width);
  return { left: rtl ? W - width - near : near, top: at(y0, H - height), width,
    height };
}

const HALF = 960;
// heights to widths: a screen beside words, and one shown for all it holds
const SHAPES = { rows: 0.625, tall: 0.9 };

/** `out/from` as WebP beside itself, `width` wide at most. */
async function webp(out, from, width, tag) {
  const src = from.replace(/\.\w+$/, `${tag}.webp`);
  const info = await sharp(path.join(out, from))
    .resize({ width, withoutEnlargement: true }).webp()
    .toFile(path.join(out, src));
  return { src, w: info.width };
}

/** `box` of the screen `from`, saved beside it in both forms. */
async function cut(out, from, box, tag) {
  if (!box) return null;
  const src = from.replace(/(\.\w+)$/, `-${tag}.png`);
  await sharp(path.join(out, from)).extract(box).png()
    .toFile(path.join(out, src));
  return { src, w: box.width, h: box.height,
    webp: await webp(out, src, undefined, '') };
}

/** A crop read close up, inside its margin, with its WebP. */
async function margined(out, c) {
  const src = c.src.replace(/(\.\w+)$/, '-in.png');
  const size = await framed(path.join(out, c.src), path.join(out, src));
  return { src, ...size, webp: await webp(out, src, undefined, '') };
}

/** The crops the composed pages take, which end between things: `rows`
 * and `tall` for the screen, `detail` for a phone. */
async function cleanCrops(out, from, heading) {
  const file = path.join(out, from);
  const made = {};
  for (const [key, shape] of Object.entries(SHAPES)) {
    const c = await cut(out, from, await rowsBox(file, shape), key);
    if (c) {
      made[key] = { src: c.src, w: c.w, h: c.h, webp: [await webp(out,
        c.src, HALF, '-half'), c.webp] };
    }
  }
  const detail = await cut(out, from, await detailBox(file, heading),
    'detail');
  return detail ? { ...made, detail: await margined(out, detail) } : made;
}

/** A phone twin, filed as `<id>-phone`: the same screen as the product
 * lays it out on a phone, already ending on a whole card. */
async function twin(out, s) {
  if (!s) return {};
  const { src, w, h } = await margined(out, s);
  const webps = [await webp(out, src, Math.round(w / 2), '-half'),
    await webp(out, src, undefined, '')];
  return { phone: { src, w, h, webp: webps } };
}

/** `screens` with a `focus` crop on each of `ids`, cut from the screen
 * as filed (`whole`): a trimmed copy reads at another scale. Both come in
 * WebP too, as the page writes this picture's sources itself. */
export async function focusScreens(out, screens, ids, whole = screens) {
  const all = { ...screens };
  for (const id of ids) {
    if (!all[id] || id.endsWith('-phone')) continue;
    const from = whole[id].src;
    const box = await focusBox(path.join(out, from), /-ar$/.test(id));
    const focus = await cut(out, from, box, 'focus');
    const full = await webp(out, all[id].src, undefined, '-full');
    const half = await webp(out, all[id].src, HALF, '-half');
    all[id] = { ...all[id], webp: [half, full], focus,
      ...await cleanCrops(out, from, box.top),
      ...await twin(out, whole[`${id}-phone`]) };
  }
  return all;
}
