// Lays real screen files onto the panels of a made picture, in each
// panel's own perspective, keeping the scene's light, a little grain
// and soft edges, so every letter is the product's own. The check
// compares each panel with what its source file should give there.
import { createRequire } from 'node:module';

export const sharp = createRequire(new URL(
  '../../packages/asset-pipe/package.json', import.meta.url))('sharp');

const SS = [0.25, 0.75]; // four samples a pixel: soft, unjagged edges
const BLOCK = 16;
/** A block differs when its mean gap, light allowed for, passes this. */
const GAP = 14;
const BAD_SHARE = 0.04;

const raw = async (img) => {
  const { data, info } = await sharp(img).removeAlpha().toColourspace(
    'srgb').raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
};

/** Solves a*x = b (8 by 8), Gauss-Jordan with pivoting. */
function solve(a, b) {
  const m = a.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < 8; c += 1) {
    let p = c;
    for (let r = c + 1; r < 8; r += 1) {
      if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r;
    }
    if (Math.abs(m[p][c]) < 1e-9) throw new Error('panel corners collapse');
    [m[c], m[p]] = [m[p], m[c]];
    for (let r = 0; r < 8; r += 1) {
      if (r === c) continue;
      const f = m[r][c] / m[c][c];
      for (let k = c; k < 9; k += 1) m[r][k] -= f * m[c][k];
    }
  }
  return m.map((r, i) => r[8] / r[i]);
}

/** Maps a picture point inside `quad` (TL, TR, BR, BL) to 0..1 of the
 * screen. */
function unwarp(quad) {
  const to = [[0, 0], [1, 0], [1, 1], [0, 1]];
  const a = []; const b = [];
  quad.forEach(([x, y], i) => {
    const [u, v] = to[i];
    a.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
    a.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
  });
  const [p, q, r, s, t, o, g, h] = solve(a, b);
  return (x, y) => {
    const d = g * x + h * y + 1;
    return [(p * x + q * y + r) / d, (s * x + t * y + o) / d];
  };
}

const inside = (poly, x, y) => poly.reduce((hit, [ax, ay], i) => {
  const [bx, by] = poly[(i + poly.length - 1) % poly.length];
  return (ay > y) !== (by > y)
    && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !hit : hit;
}, false);

const dist = ([ax, ay], [bx, by]) => Math.hypot(ax - bx, ay - by);

/** The source cut to the panel's shape at its size; `position` names
 * the part kept (a sidebar page its left, a centred page its middle). */
async function fitted(source, quad, position = 'left top') {
  const w = Math.round((dist(quad[0], quad[1]) + dist(quad[3], quad[2])) / 2);
  const h = Math.round((dist(quad[0], quad[3]) + dist(quad[1], quad[2])) / 2);
  return raw(await sharp(source).resize(w, h, { fit: 'cover',
    position, kernel: 'lanczos3' }).png().toBuffer());
}

/** Bilinear colour of `img` at 0..1, into `out`. */
function sample(img, u, v, out) {
  const x = Math.min(Math.max(u * img.w - 0.5, 0), img.w - 1);
  const y = Math.min(Math.max(v * img.h - 0.5, 0), img.h - 1);
  const x0 = Math.floor(x); const y0 = Math.floor(y);
  const x1 = Math.min(x0 + 1, img.w - 1);
  const y1 = Math.min(y0 + 1, img.h - 1);
  const fx = x - x0; const fy = y - y0;
  const at = (i, j, c) => img.data[(j * img.w + i) * 3 + c];
  for (let c = 0; c < 3; c += 1) {
    out[c] += (at(x0, y0, c) * (1 - fx) + at(x1, y0, c) * fx) * (1 - fy)
      + (at(x0, y1, c) * (1 - fx) + at(x1, y1, c) * fx) * fy;
  }
}

/** Calls `hit(x, y, colour, cover)` for every pixel of the panel. */
async function eachPixel(panel, hit) {
  const src = await fitted(panel.source, panel.quad,
    panel.position);
  const map = unwarp(panel.quad);
  const xs = panel.quad.map((p) => p[0]);
  const ys = panel.quad.map((p) => p[1]);
  for (let y = Math.floor(Math.min(...ys)); y < Math.max(...ys); y += 1) {
    for (let x = Math.floor(Math.min(...xs)); x < Math.max(...xs); x += 1) {
      const sum = [0, 0, 0];
      let n = 0;
      for (const dy of SS) {
        for (const dx of SS) {
          const [u, v] = map(x + dx, y + dy);
          if (u < 0 || u > 1 || v < 0 || v > 1) continue;
          if ((panel.hide ?? []).some((p) => inside(p, x + dx, y + dy))) {
            continue;
          }
          sample(src, u, v, sum);
          n += 1;
        }
      }
      if (n) hit(x, y, sum.map((s) => s / n), n / 4);
    }
  }
}

/** The light that fell on a panel: the bright level of the old picture
 * near each corner, blended across, so what was drawn there does not
 * show through. Held between 0.82 and 1. */
function lightOn(img, quad) {
  const map = unwarp(quad);
  const seen = [[], [], [], []];
  const xs = quad.map((p) => p[0]); const ys = quad.map((p) => p[1]);
  for (let y = Math.floor(Math.min(...ys)); y < Math.max(...ys); y += 2) {
    for (let x = Math.floor(Math.min(...xs)); x < Math.max(...xs); x += 2) {
      const [u, v] = map(x, y);
      const near = (t) => (t >= 0.02 && t < 0.2 ? 0
        : t > 0.8 && t <= 0.98 ? 1 : -1);
      const [i, j] = [near(u), near(v)];
      if (i >= 0 && j >= 0) seen[j * 2 + i].push(img.data[(y * img.w + x)
        * 3 + 1]);
    }
  }
  const high = seen.map((s) => s.sort((a, b) => a - b)[Math.floor(s.length
    * 0.9)] ?? 255);
  const peak = Math.max(1, ...high);
  return (x, y) => {
    const [u, v] = map(x + 0.5, y + 0.5).map((t) => Math.min(1, Math.max(0,
      t)));
    const at = (high[0] * (1 - u) + high[1] * u) * (1 - v)
      + (high[2] * (1 - u) + high[3] * u) * v;
    return Math.min(1, Math.max(0.82, at / peak));
  };
}

/** The picture with each panel's real screen laid on it (PNG bytes).
 * `panels`: [{ source, quad, hide, position }]. */
export async function layScreens(base, panels) {
  const img = await raw(base);
  const old = { ...img, data: Buffer.from(img.data) };
  for (const panel of panels) {
    const light = lightOn(old, panel.quad);
    await eachPixel(panel, (x, y, colour, cover) => {
      if (x < 0 || y < 0 || x >= img.w || y >= img.h) return;
      const i = (y * img.w + x) * 3;
      const k = light(x, y);
      const grain = (((x * 73 + y * 151) % 7) - 3) * 0.6;
      for (let c = 0; c < 3; c += 1) {
        img.data[i + c] = Math.min(255, Math.max(0, Math.round(img.data[i + c]
          * (1 - cover) + (colour[c] * k + grain) * cover)));
      }
    });
  }
  return sharp(img.data, { raw: { width: img.w, height: img.h,
    channels: 3 } }).png().toBuffer();
}

/** Whether a panel of `picture` shows its source file: block by block,
 * allowing one light level a block. { matches, badShare, blocks } */
export async function screenMatches(picture, panel) {
  const img = await raw(picture);
  const blocks = new Map();
  await eachPixel(panel, (x, y, colour, cover) => {
    if (cover < 1) return;
    const key = `${Math.floor(x / BLOCK)},${Math.floor(y / BLOCK)}`;
    const b = blocks.get(key) ?? blocks.set(key, []).get(key);
    const i = (y * img.w + x) * 3;
    b.push([colour[1], img.data[i + 1]]);
  });
  const whole = [...blocks.values()].filter((b) => b.length > BLOCK * 4);
  const bad = whole.filter((b) => {
    const want = b.reduce((a, p) => a + p[0], 0);
    const got = b.reduce((a, p) => a + p[1], 0);
    const k = want ? got / want : 1;
    const gap = b.reduce((a, p) => a + Math.abs(p[0] * k - p[1]), 0);
    return k < 0.6 || k > 1.2 || gap / b.length > GAP;
  }).length;
  const badShare = whole.length ? bad / whole.length : 1;
  return { matches: badShare <= BAD_SHARE, badShare, blocks: whole.length };
}
