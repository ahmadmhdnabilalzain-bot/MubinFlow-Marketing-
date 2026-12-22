// A material picture: one solid form (solids.mjs) lit as a product shot
// in a small studio, ray-marched in code and written as a JPEG. The look
// follows the order's design direction; the colours are its theme's.
// The same order always draws the same picture.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { field, hit, SOLIDS } from './solids.mjs';

const sharp = createRequire(new URL('../../../../packages/asset-pipe/'
  + 'package.json', import.meta.url))('sharp');

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)
  / 255);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const clamp = (v) => Math.min(1, Math.max(0, v));
const unit = (x, y, z) => {
  const l = Math.hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
};

/** The studio of each direction. */
function studio(direction, t) {
  const accent = rgb(t.accent);
  const [bg, ink] = [rgb(t.bg), rgb(t.ink)];
  const [dark, light] = t.ground === 'dark' ? [bg, ink] : [ink, bg];
  if (direction === 'cinematic') {
    const void_ = mix(dark, [0, 0, 0], 0.35);
    return { top: mix(void_, accent, 0.16), low: void_, accent,
      other: mix(dark, light, 0.16), gloss: 0.55, spec: 90,
      key: [1, 0.97, 0.93], rim: accent, fill: 0.16 };
  }
  if (direction === 'editorial') {
    const paper = mix(light, accent, 0.07);
    return { top: mix(paper, [1, 1, 1], 0.4), low: mix(paper, dark, 0.1),
      accent, other: mix(light, [1, 1, 1], 0.5), gloss: 0.06, spec: 14,
      key: [1, 0.93, 0.84], rim: [1, 0.9, 0.8], fill: 0.5 };
  }
  return { top: mix(light, [1, 1, 1], 0.6), low: mix(light, dark, 0.2),
    accent, other: mix(dark, light, 0.3), gloss: 0.34, spec: 48,
    key: [0.98, 0.99, 1], rim: [1, 1, 1], fill: 0.38 };
}

const KEY = unit(-0.55, 0.78, 0.45);

function march(shape, turn, o, d) {
  let t = 2;
  for (let i = 0; i < 96 && t < 16; i += 1) {
    const h = field(shape, o[0] + d[0] * t, o[1] + d[1] * t,
      o[2] + d[2] * t, turn);
    if (h < 0.002 * t * 0.3) return t;
    t += h * 0.95;
  }
  return -1;
}

function shadow(shape, turn, p) {
  let res = 1;
  let t = 0.03;
  for (let i = 0; i < 40 && t < 5; i += 1) {
    const h = field(shape, p[0] + KEY[0] * t, p[1] + KEY[1] * t,
      p[2] + KEY[2] * t, turn);
    res = Math.min(res, (7 * h) / t);
    if (res < 0.01) return 0;
    t += Math.min(Math.max(h, 0.02), 0.3);
  }
  return clamp(res);
}

const normal = (shape, turn, [x, y, z]) => {
  const f = (a, b, c) => field(shape, x + a, y + b, z + c, turn);
  const e = 0.0015;
  const [a, b, c, d] = [f(e, -e, -e), f(-e, -e, e), f(-e, e, -e),
    f(e, e, e)];
  return unit(a - b - c + d, -a - b + c + d, -a + b - c + d);
};

const occlusion = (shape, turn, p, n) => {
  let sum = 0;
  for (let i = 1; i <= 5; i += 1) {
    const h = 0.07 * i;
    sum += (h - field(shape, p[0] + n[0] * h, p[1] + n[1] * h,
      p[2] + n[2] * h, turn)) / (1 << i);
  }
  return clamp(1 - 2.4 * sum);
};

/** What a polished surface mirrors: the sweep and two soft boxes. */
function around(s, r) {
  const base = mix(s.low, s.top, clamp(r[1] * 0.8 + 0.5));
  const strip = clamp(1 - Math.abs(r[0] + 0.55) * 4) * clamp(r[1] * 3);
  const roof = clamp((r[1] - 0.72) * 5);
  const edge = clamp(1 - Math.abs(r[0] - 0.8) * 5) * clamp(r[1] + 0.3);
  return base.map((v, i) => v + s.key[i] * (strip + roof * 0.7)
    + s.rim[i] * edge * 0.9);
}

function shade(s, shape, turn, p, d) {
  field(shape, p[0], p[1], p[2], turn);
  const m = hit.m;
  const n = m === 2 ? [0, 1, 0] : normal(shape, turn, p);
  const sun = clamp(n[0] * KEY[0] + n[1] * KEY[1] + n[2] * KEY[2])
    * shadow(shape, turn, p);
  const ao = occlusion(shape, turn, p, n);
  if (m === 2) {
    const far = clamp((Math.hypot(p[0], p[2]) - 1.2) / 3.5);
    const lit = 0.55 + 0.3 * sun + 0.15 * ao;
    return mix(s.low.map((v) => v * (lit + 0.12) * (0.55 + 0.45 * ao)),
      s.top, far);
  }
  const base = m === 0 ? s.accent : s.other;
  const k = d[0] * n[0] + d[1] * n[1] + d[2] * n[2];
  const r = d.map((v, i) => v - 2 * k * n[i]);
  const fres = s.gloss + (1 - s.gloss) * (1 + k) ** 5 * 0.7;
  const env = around(s, r);
  const spec = clamp(r[0] * KEY[0] + r[1] * KEY[1] + r[2] * KEY[2])
    ** s.spec * s.gloss * 2 * sun;
  const back = clamp(-n[0] * 0.7 - n[2] * 0.6) * (1 + k) * 0.8;
  return base.map((c, i) => {
    const body = c * (s.fill * ao * (0.6 + 0.4 * n[1])
      + 0.85 * sun * s.key[i] + 0.2 * ao) + s.rim[i] * back * 0.5;
    return body * (1 - fres * 0.6) + env[i] * fres * ao + spec;
  });
}

function camera(o, w, h) {
  const at = [0, 0.98, 0];
  const f = unit(at[0] - o[0], at[1] - o[1], at[2] - o[2]);
  const side = unit(-f[2], 0, f[0]);
  const up = [side[1] * f[2] - side[2] * f[1], side[2] * f[0] - side[0]
    * f[2], side[0] * f[1] - side[1] * f[0]];
  const zoom = 0.3 * Math.max(1, (h / w) * 1.25);
  return (x, y) => {
    const u = ((2 * x - w) / h) * zoom;
    const v = ((h - 2 * y) / h) * zoom;
    return unit(...f.map((c, i) => c + side[i] * u + up[i] * v));
  };
}

/** The raw RGB pixels of one picture. */
export function pixels({ theme, direction, seed, w, h }) {
  const s = studio(direction, theme);
  const shape = SOLIDS[seed % SOLIDS.length];
  const turn = -0.35 + ((seed * 7) % 9) * 0.06;
  const low = direction === 'editorial' ? 3.6 : 2.7;
  const eye = [1.5, low, 7.2];
  const ray = camera(eye, w, h);
  const sample = (x, y) => {
    const d = ray(x, y);
    const t = march(shape, turn, eye, d);
    const c = t < 0 ? s.top : shade(s, shape, turn, eye.map((v, i) => v
      + d[i] * t), d);
    const vig = 1 - 0.16 * (((x / w - 0.5) ** 2 + (y / h - 0.5) ** 2) * 2);
    // a soft shoulder keeps highlights from clipping flat
    return c.map((v) => clamp((v > 0.85 ? 0.85 + (v - 0.85) * 0.35 : v)
      * vig));
  };
  const first = new Float32Array(w * h * 3);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      first.set(sample(x + 0.5, y + 0.5), (y * w + x) * 3);
    }
  }
  return smooth(first, w, h, sample);
}

/** Only the pixels on an edge are sampled again. */
function smooth(first, w, h, sample) {
  const out = Buffer.alloc(w * h * 3);
  const step = (i, j) => Math.abs(first[i] - first[j])
    + Math.abs(first[i + 1] - first[j + 1]);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const i = (y * w + x) * 3;
      let c = [first[i], first[i + 1], first[i + 2]];
      if ((x && step(i, i - 3) > 0.07) || (y && step(i, i - w * 3) > 0.07)) {
        const more = [[0.2, 0.3], [0.7, 0.2], [0.3, 0.8], [0.8, 0.7]]
          .map(([a, b]) => sample(x + a, y + b));
        c = c.map((v, k) => (more.reduce((n, m) => n + m[k], v)) / 5);
      }
      c.forEach((v, k) => { out[i + k] = Math.round(v * 255); });
    }
  }
  return out;
}

const made = new Map();

/** `count` pictures into out/assets: [{ src, w, h }]. */
export async function materials(out, { theme, direction, count,
  w = 720, h = 560 }) {
  const list = [];
  fs.mkdirSync(path.join(out, 'assets'), { recursive: true });
  for (let seed = 0; seed < count; seed += 1) {
    const src = `assets/form-${direction}-${seed + 1}.jpg`;
    const key = JSON.stringify([theme.accent, theme.bg, theme.ink,
      direction, seed, w, h]);
    if (!made.has(key)) {
      made.set(key, await sharp(pixels({ theme, direction, seed, w, h }),
        { raw: { width: w, height: h, channels: 3 } })
        .jpeg({ quality: 82, mozjpeg: true }).toBuffer());
    }
    fs.writeFileSync(path.join(out, src), made.get(key));
    list.push({ src, w, h });
  }
  return list;
}
