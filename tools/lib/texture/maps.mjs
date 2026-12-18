// Turns a material recipe into map data: sample the recipe over a
// wrapped grid, shrink by box filter (the wrap is kept, so a 1K set
// is the same material as the 2K one), derive normal and cavity AO
// from the height with wrapped neighbours, then encode to bytes.
import { toSrgb8 } from './colour.mjs';
import { clamp } from './noise.mjs';

export const MAP_NAMES = ['albedo', 'normal', 'roughness', 'metalness',
  'ao', 'height'];
const FIELDS = ['h', 'r', 'g', 'b', 'rough', 'metal', 'ao'];

export function newFields(n) {
  const f = { n };
  for (const k of FIELDS) f[k] = new Float32Array(n * n);
  return f;
}

// Sample the recipe at pixel centres over one tile.
export function generate(recipe, n, seed) {
  const f = newFields(n);
  const sample = recipe.init(seed);
  const [pu, pv] = recipe.phase ?? [0, 0];
  const o = { h: 0, r: 0, g: 0, b: 0, rough: 0.5, metal: 0, ao: 1 };
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      o.ao = 1;
      sample((x + 0.5) / n + pu, (y + 0.5) / n + pv, o);
      const i = y * n + x;
      for (const k of FIELDS) f[k][i] = o[k];
    }
  }
  return f;
}

// Halve the size with a 2x2 box filter.
export function halve(f) {
  const n = f.n >> 1;
  const out = newFields(n);
  for (const k of FIELDS) {
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const i = 2 * y * f.n + 2 * x;
        out[k][y * n + x] = (f[k][i] + f[k][i + 1] + f[k][i + f.n]
          + f[k][i + f.n + 1]) / 4;
      }
    }
  }
  return out;
}

// Wrapped box blur of one field, radius r pixels.
function blur(src, n, r) {
  const tmp = new Float32Array(n * n);
  const out = new Float32Array(n * n);
  const w = 2 * r + 1;
  for (let y = 0; y < n; y++) {
    let s = 0;
    for (let k = -r; k <= r; k++) s += src[y * n + ((k + n) % n)];
    for (let x = 0; x < n; x++) {
      tmp[y * n + x] = s / w;
      s += src[y * n + ((x + r + 1) % n)] - src[y * n + ((x - r + n) % n)];
    }
  }
  for (let x = 0; x < n; x++) {
    let s = 0;
    for (let k = -r; k <= r; k++) s += tmp[((k + n) % n) * n + x];
    for (let y = 0; y < n; y++) {
      out[y * n + x] = s / w;
      s += tmp[((y + r + 1) % n) * n + x] - tmp[((y - r + n) % n) * n + x];
    }
  }
  return out;
}

// Tangent-space normal (OpenGL, +Y up) from height. bump is the relief
// in tile widths, so the look does not change with the size.
export function normalOf(h, n, bump) {
  const out = new Float32Array(n * n * 3);
  const k = (bump * n) / 2;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const xl = y * n + ((x + n - 1) % n);
      const xr = y * n + ((x + 1) % n);
      const yu = ((y + n - 1) % n) * n + x;
      const yd = ((y + 1) % n) * n + x;
      const nx = -k * (h[xr] - h[xl]);
      const ny = k * (h[yd] - h[yu]);
      const len = Math.hypot(nx, ny, 1);
      const i = (y * n + x) * 3;
      out[i] = nx / len;
      out[i + 1] = ny / len;
      out[i + 2] = 1 / len;
    }
  }
  return out;
}

// Cavity occlusion: darker where the surface sits below its surroundings.
export function cavityAo(f) {
  const n = f.n;
  const soft = blur(f.h, n, Math.max(2, Math.round(n / 48)));
  const ao = new Float32Array(n * n);
  for (let i = 0; i < ao.length; i++) {
    ao[i] = f.ao[i] * clamp(1 - 1.8 * Math.max(0, soft[i] - f.h[i]));
  }
  return ao;
}

const to8 = (v) => Math.round(clamp(v) * 255);

// Encode one field set to the six maps as bytes (Uint8Array / 16-bit).
export function encodeMaps(f, bump) {
  const n = f.n;
  const px = n * n;
  const albedo = new Uint8Array(px * 3);
  const normal = new Uint8Array(px * 3);
  const nrm = normalOf(f.h, n, bump);
  for (let i = 0; i < px; i++) {
    albedo[i * 3] = toSrgb8(f.r[i]);
    albedo[i * 3 + 1] = toSrgb8(f.g[i]);
    albedo[i * 3 + 2] = toSrgb8(f.b[i]);
    for (let c = 0; c < 3; c++) {
      normal[i * 3 + c] = Math.round((nrm[i * 3 + c] * 0.5 + 0.5) * 255);
    }
  }
  const grey = (a) => Uint8Array.from(a, to8);
  const ao = cavityAo(f);
  const height = Uint16Array.from(f.h, (v) => Math.round(clamp(v) * 65535));
  return {
    n,
    albedo: { data: albedo, ch: 3, bits: 8 },
    normal: { data: normal, ch: 3, bits: 8 },
    roughness: { data: grey(f.rough), ch: 1, bits: 8 },
    metalness: { data: grey(f.metal), ch: 1, bits: 8 },
    ao: { data: grey(ao), ch: 1, bits: 8 },
    height: { data: height, ch: 1, bits: 16 },
    nrm,
    ao32: ao,
  };
}
