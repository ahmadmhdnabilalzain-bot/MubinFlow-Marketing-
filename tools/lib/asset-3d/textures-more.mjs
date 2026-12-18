// More procedural PBR maps for the prop library: each kind gives a
// colour map (a tint the material colour multiplies), a roughness and
// metal value and a height for the normal map. Seeded noise only; no
// picture from anywhere else is read.
function hash(x, y, seed) {
  let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/** Value noise that tiles every `period` cells (so maps repeat). */
export function tnoise(x, y, seed, cell, size) {
  const per = Math.max(1, Math.round(size / cell));
  const gx = x / cell;
  const gy = y / cell;
  const x0 = Math.floor(gx);
  const y0 = Math.floor(gy);
  const fx = gx - x0;
  const fy = gy - y0;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const n = (a, b) => hash(((a % per) + per) % per, ((b % per) + per) % per,
    seed);
  const top = n(x0, y0) * (1 - sx) + n(x0 + 1, y0) * sx;
  const bot = n(x0, y0 + 1) * (1 - sx) + n(x0 + 1, y0 + 1) * sx;
  return top * (1 - sy) + bot * sy;
}

const fbm = (x, y, s, size) => tnoise(x, y, s, 32, size) * 0.5
  + tnoise(x, y, s + 1, 16, size) * 0.3 + tnoise(x, y, s + 2, 4, size) * 0.2;

/** Each kind: (x, y, size) => { c: [r,g,b] 0..1, r: rough, m: metal,
 * h: height }. */
export const MORE_KINDS = {
  wood: (x, y, n) => {
    const warp = tnoise(x, y, 11, 64, n) * 2.2;
    const ring = Math.sin((x * 0.35 + warp) * 2.2) * 0.5 + 0.5;
    const fine = tnoise(x, y * 0.12, 13, 1, n);
    const tone = tnoise(x, y, 17, 48, n);
    const v = 0.58 + ring * 0.1 + fine * 0.14 + tone * 0.22;
    return { c: [v, v * 0.92, v * 0.82], r: 0.62 + fine * 0.28, m: 0,
      h: ring * 0.3 + fine * 0.7 };
  },
  rust: (x, y, n) => {
    const p = fbm(x, y, 21, n);
    const k = p > 0.52 ? Math.min(1, (p - 0.52) * 5) : 0;
    const base = 0.78 + tnoise(x, y, 23, 2, n) * 0.2;
    return { c: [base + k * 0.1, base - k * 0.28, base - k * 0.5],
      r: 0.45 + k * 0.45, m: 1 - k * 0.8, h: k * 0.5 + p * 0.3 };
  },
  stone: (x, y, n) => {
    const p = fbm(x, y, 31, n);
    const g = tnoise(x, y, 33, 2, n);
    const v = 0.6 + p * 0.3 + g * 0.1;
    return { c: [v, v * 0.98, v * 0.94], r: 0.85 + g * 0.1, m: 0,
      h: p * 0.7 + g * 0.3 };
  },
  leather: (x, y, n) => {
    const c = tnoise(x, y, 41, 3, n) * 0.6 + tnoise(x, y, 42, 1, n) * 0.4;
    const v = 0.72 + c * 0.25;
    return { c: [v, v * 0.95, v * 0.92], r: 0.5 + c * 0.25, m: 0,
      h: c };
  },
  fabric: (x, y, n) => {
    const t = ((x >> 1) + (y >> 1)) % 2 ? 0.5 : 0.1;
    const w = tnoise(x, y, 51, 1, n) * 0.3;
    const v = 0.78 + t * 0.18 + w * 0.2;
    return { c: [v, v, v], r: 0.9, m: 0, h: t + w };
  },
  paint: (x, y, n) => {
    const p = fbm(x, y, 61, n);
    const chip = p > 0.66 ? (p - 0.66) * 4 : 0;
    const v = 0.9 - tnoise(x, y, 63, 2, n) * 0.08;
    return { c: [v - chip * 0.3, v - chip * 0.4, v - chip * 0.5],
      r: 0.55 + chip * 0.4, m: chip > 0.2 ? 0.6 : 0, h: chip };
  },
  plastic: (x, y, n) => {
    const g = tnoise(x, y, 71, 1, n) * 0.5 + tnoise(x, y, 72, 6, n) * 0.5;
    const v = 0.92 + g * 0.08;
    return { c: [v, v, v], r: 0.4 + g * 0.25, m: 0, h: g * 0.3 };
  },
  moss: (x, y, n) => {
    const p = fbm(x, y, 81, n);
    const g = tnoise(x, y, 83, 1, n);
    return { c: [0.35 + g * 0.2, 0.55 + p * 0.3, 0.2 + g * 0.1],
      r: 0.95, m: 0, h: p * 0.6 + g * 0.4 };
  },
  scratched: (x, y, n) => {
    const s = tnoise(x * 0.05, y * 3, 91, 1, n) > 0.8 ? 1 : 0;
    const v = 0.82 + tnoise(x, y, 93, 4, n) * 0.12 - s * 0.15;
    return { c: [v, v, v * 1.02], r: 0.32 + s * 0.3, m: 1, h: s * 0.4 };
  },
};
