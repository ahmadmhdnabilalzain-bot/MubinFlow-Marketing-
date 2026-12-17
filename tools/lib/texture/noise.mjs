// Tileable noise for the texture pack. Every function is periodic in
// x and y with period 1 when its lattice counts (fx, fy) are whole
// numbers, so a map built only from these has no seam when repeated.
// All of it is ours: standard maths, seeded by a small integer hash.

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const mix = (a, b, t) => a + (b - a) * t;
export function sstep(a, b, v) {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
}
const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);

// Integer hash of a cell and a seed, to [0, 1). Two rounds of the
// murmur3 finaliser, so nearby cells give unrelated values.
function fmix(h) {
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  return h ^ (h >>> 16);
}
export function hash2(x, y, s) {
  let h = fmix(Math.imul(s | 0, 0x9e3779b1) ^ (x | 0));
  h = fmix(h ^ Math.imul(y | 0, 0x85ebca77));
  return (h >>> 0) / 4294967296;
}

const wrap = (i, n) => ((i % n) + n) % n;

// Value noise, 0..1, lattice of fx by fy cells across the tile.
export function vnoise(x, y, fx, fy, s) {
  const px = x * fx;
  const py = y * fy;
  const xf = Math.floor(px);
  const yf = Math.floor(py);
  const tx = fade(px - xf);
  const ty = fade(py - yf);
  const x0 = wrap(xf, fx);
  const y0 = wrap(yf, fy);
  const x1 = x0 + 1 === fx ? 0 : x0 + 1;
  const y1 = y0 + 1 === fy ? 0 : y0 + 1;
  const a = hash2(x0, y0, s);
  const b = hash2(x1, y0, s);
  const c = hash2(x0, y1, s);
  const d = hash2(x1, y1, s);
  return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
}

// Fractal sum of value noise, 0..1. f is the first octave's count.
export function fbm(x, y, f, oct, s, gain = 0.5, fy = f) {
  let sum = 0;
  let amp = 1;
  let norm = 0;
  let a = f;
  let b = fy;
  for (let i = 0; i < oct; i++) {
    sum += amp * vnoise(x, y, a, b, s + i * 17);
    norm += amp;
    amp *= gain;
    a *= 2;
    b *= 2;
  }
  return sum / norm;
}

// Ridged noise, 0..1, sharp creases where the value noise crosses 0.5.
export function ridged(x, y, f, oct, s, gain = 0.5) {
  let sum = 0;
  let amp = 1;
  let norm = 0;
  let a = f;
  for (let i = 0; i < oct; i++) {
    const n = vnoise(x, y, a, a, s + i * 31);
    sum += amp * (1 - Math.abs(2 * n - 1));
    norm += amp;
    amp *= gain;
    a *= 2;
  }
  return sum / norm;
}

// Cellular (Worley) noise on a wrapped fx by fy grid. Fills out with
// f1, f2 (distances in cell units), id (0..1 per cell), cx, cy
// (the nearest point, in tile units) and returns out.
export function worley(x, y, fx, fy, s, out, jitter = 0.9) {
  const px = x * fx;
  const py = y * fy;
  const ix = Math.floor(px);
  const iy = Math.floor(py);
  let f1 = 9;
  let f2 = 9;
  let id = 0;
  let cx = 0;
  let cy = 0;
  for (let j = -1; j <= 1; j++) {
    for (let i = -1; i <= 1; i++) {
      const gx = ix + i;
      const gy = iy + j;
      const hx = wrap(gx, fx);
      const hy = wrap(gy, fy);
      const ox = gx + 0.5 + (hash2(hx, hy, s) - 0.5) * jitter;
      const oy = gy + 0.5 + (hash2(hx, hy, s + 5) - 0.5) * jitter;
      const dx = ox - px;
      const dy = oy - py;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < f1) {
        f2 = f1;
        f1 = d;
        id = hash2(hx, hy, s + 11);
        cx = ox / fx;
        cy = oy / fy;
      } else if (d < f2) f2 = d;
    }
  }
  out.f1 = f1;
  out.f2 = f2;
  out.id = id;
  out.cx = cx;
  out.cy = cy;
  return out;
}

// Small seeded generator for choices made once per material.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
