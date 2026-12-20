// Raster helpers of the logo gates (LEDGER 4ta): render an svg, find
// its ink, measure thin parts with a distance transform, compare two
// renders. Pure JS over @napi-rs/canvas; nothing here judges a rule.
import { createRequire } from 'node:module';

const req = createRequire(new URL(
  '../../packages/logo-library/package.json', import.meta.url));
let canvasLib;
const canvas = () => (canvasLib ??= req('@napi-rs/canvas'));

/** The viewBox size of an svg, or null. */
export function viewBoxOf(svg) {
  const m = /viewBox="\s*(-?[\d.]+)[ ,]+(-?[\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/
    .exec(svg);
  return m ? { x: +m[1], y: +m[2], w: +m[3], h: +m[4] } : null;
}

/** Renders `svg` at width x height px; `bg` fills first (or none).
 * Returns { rgba, w, h }. */
export async function render(svg, w, h, bg) {
  const { createCanvas, loadImage } = canvas();
  const root = /<svg\b[^>]*>/.exec(svg)[0]
    .replace(/\s(?:width|height)="[^"]*"/g, '');
  const sized = svg.replace(/<svg\b[^>]*>/, root.replace('<svg',
    `<svg width="${w}" height="${h}"`));
  const img = await loadImage(Buffer.from(sized));
  const c = createCanvas(w, h);
  const g = c.getContext('2d');
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
  g.drawImage(img, 0, 0, w, h);
  return { rgba: g.getImageData(0, 0, w, h).data, w, h };
}

/** Renders at a height in px (width follows the viewBox). */
export async function renderH(svg, hpx, bg) {
  const vb = viewBoxOf(svg);
  if (!vb) throw new Error('svg has no viewBox');
  return render(svg, Math.max(1, Math.round(vb.w / vb.h * hpx)), hpx, bg);
}

/** A 0/1 mask of the pixels with alpha at least `min`. */
export function inkMask(r, min = 128) {
  const m = new Uint8Array(r.w * r.h);
  for (let i = 0; i < m.length; i++) m[i] = r.rgba[i * 4 + 3] >= min ? 1 : 0;
  return { m, w: r.w, h: r.h };
}

/** The box of the ink {x0, y0, x1, y1} (inclusive), or null. */
export function bboxOf({ m, w, h }) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!m[y * w + x]) continue;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
  }
  return x1 < 0 ? null : { x0, y0, x1, y1 };
}

export const area = (mask) => mask.m.reduce((a, v) => a + v, 0);

const INF = 1e12;

function edt1d(f, n, d, v, z) {
  let k = 0;
  v[0] = 0; z[0] = -INF; z[1] = INF;
  const cut = (q, p) => ((f[q] + q * q) - (f[p] + p * p)) / (2 * q - 2 * p);
  for (let q = 1; q < n; q++) {
    let s = cut(q, v[k]);
    while (s <= z[k]) { k--; s = cut(q, v[k]); }
    k++; v[k] = q; z[k] = s; z[k + 1] = INF;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    d[q] = (q - v[k]) * (q - v[k]) + f[v[k]];
  }
}

/** Squared distance of every pixel to the nearest pixel where
 * `target(m[i])` is true (exact, Felzenszwalb). */
export function distance({ m, w, h }, target) {
  const g = new Float64Array(w * h);
  for (let i = 0; i < g.length; i++) g[i] = target(m[i]) ? 0 : INF;
  const n = Math.max(w, h);
  const f = new Float64Array(n), d = new Float64Array(n);
  const v = new Int32Array(n), z = new Float64Array(n + 1);
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) f[y] = g[y * w + x];
    edt1d(f, h, d, v, z);
    for (let y = 0; y < h; y++) g[y * w + x] = d[y];
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) f[x] = g[y * w + x];
    edt1d(f, w, d, v, z);
    for (let x = 0; x < w; x++) g[y * w + x] = d[x];
  }
  return g;
}

/** Connected parts (4-neighbour) of a 0/1 array: [{ size, cx, cy }]. */
export function parts(m, w, h) {
  const seen = new Uint8Array(m.length), out = [];
  for (let s = 0; s < m.length; s++) {
    if (!m[s] || seen[s]) continue;
    const st = [s]; seen[s] = 1;
    let size = 0, sx = 0, sy = 0;
    while (st.length) {
      const i = st.pop(), x = i % w, y = (i - x) / w;
      size++; sx += x; sy += y;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1,
        y > 0 ? i - w : -1, y < h - 1 ? i + w : -1]) {
        if (j >= 0 && m[j] && !seen[j]) { seen[j] = 1; st.push(j); }
      }
    }
    out.push({ size, cx: sx / size, cy: sy / size });
  }
  return out;
}

/** Ink the opening of radius `r` removes: the parts narrower than 2r.
 * Returns the removed pixels as a 0/1 array. */
export function thinInk(mask, r) {
  const { m, w, h } = mask;
  const toPaper = distance(mask, (v) => v === 0);
  const core = { m: Uint8Array.from(toPaper, (d) => (d > r * r ? 1 : 0)),
    w, h };
  const toCore = distance(core, (v) => v === 1);
  return Uint8Array.from(m, (v, i) => (v && toCore[i] > r * r ? 1 : 0));
}

/** Paper the closing of radius `r` fills: the gaps narrower than 2r,
 * inside the ink's own box. */
export function thinPaper(mask, r) {
  const inv = { m: Uint8Array.from(mask.m, (v) => 1 - v), w: mask.w,
    h: mask.h };
  const box = bboxOf(mask);
  const thin = thinInk(inv, r);
  if (!box) return new Uint8Array(mask.m.length);
  for (let i = 0; i < thin.length; i++) {
    const x = i % mask.w, y = (i - x) / mask.w;
    if (x < box.x0 || x > box.x1 || y < box.y0 || y > box.y1) thin[i] = 0;
  }
  return thin;
}

/** Luminance (0..255) of an rgba render laid on white. */
export function lumaOnWhite(r) {
  const out = new Float64Array(r.w * r.h);
  for (let i = 0; i < out.length; i++) {
    const a = r.rgba[i * 4 + 3] / 255;
    const c = (k) => r.rgba[i * 4 + k] * a + 255 * (1 - a);
    out[i] = 0.2126 * c(0) + 0.7152 * c(1) + 0.0722 * c(2);
  }
  return out;
}

/** Mean structural similarity (8x8 windows, step 4) of two equal
 * sized luminance arrays, 0..1 (1 is the same). */
export function ssim(a, b, w, h) {
  const c1 = (0.01 * 255) ** 2, c2 = (0.03 * 255) ** 2;
  let sum = 0, n = 0;
  for (let y = 0; y + 8 <= h; y += 4) {
    for (let x = 0; x + 8 <= w; x += 4) {
      let ma = 0, mb = 0;
      for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
        ma += a[(y + j) * w + x + i]; mb += b[(y + j) * w + x + i];
      }
      ma /= 64; mb /= 64;
      let va = 0, vb = 0, cv = 0;
      for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
        const da = a[(y + j) * w + x + i] - ma;
        const db = b[(y + j) * w + x + i] - mb;
        va += da * da; vb += db * db; cv += da * db;
      }
      va /= 63; vb /= 63; cv /= 63;
      sum += ((2 * ma * mb + c1) * (2 * cv + c2))
        / ((ma * ma + mb * mb + c1) * (va + vb + c2));
      n++;
    }
  }
  return n ? sum / n : 1;
}

/** Bilinear resample of a luminance array to w2 x h2. */
export function resample(a, w, h, w2, h2) {
  const out = new Float64Array(w2 * h2);
  for (let y = 0; y < h2; y++) {
    const fy = Math.min(h - 1, Math.max(0, (y + 0.5) * h / h2 - 0.5));
    const y0 = Math.floor(fy), y1 = Math.min(h - 1, y0 + 1), ty = fy - y0;
    for (let x = 0; x < w2; x++) {
      const fx = Math.min(w - 1, Math.max(0, (x + 0.5) * w / w2 - 0.5));
      const x0 = Math.floor(fx), x1 = Math.min(w - 1, x0 + 1), tx = fx - x0;
      const top = a[y0 * w + x0] * (1 - tx) + a[y0 * w + x1] * tx;
      const bot = a[y1 * w + x0] * (1 - tx) + a[y1 * w + x1] * tx;
      out[y * w2 + x] = top * (1 - ty) + bot * ty;
    }
  }
  return out;
}
