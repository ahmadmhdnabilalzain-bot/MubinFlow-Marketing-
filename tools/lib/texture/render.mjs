// A small pure-Node PBR preview renderer: a sphere and a flat plane,
// one key light that orbits, a studio sky for reflections. It reads
// the same maps the pack ships (albedo, normal, roughness, metalness,
// ao), so a flaw in a map shows up in the picture. No packages.
import { PALETTE, toSrgb8 } from './colour.mjs';

const CH = 9; // r g b nx ny nz rough metal ao
const BG = PALETTE.ink2;

// Pack the maps into one interleaved float texture of size n.
export function buildTex(fields, nrm, ao, n) {
  const d = new Float32Array(n * n * CH);
  for (let i = 0; i < n * n; i++) {
    const k = i * CH;
    d[k] = fields.r[i];
    d[k + 1] = fields.g[i];
    d[k + 2] = fields.b[i];
    d[k + 3] = nrm[i * 3];
    d[k + 4] = nrm[i * 3 + 1];
    d[k + 5] = nrm[i * 3 + 2];
    d[k + 6] = fields.rough[i];
    d[k + 7] = fields.metal[i];
    d[k + 8] = ao[i];
  }
  return { d, n };
}

const tap = new Float32Array(CH);
// Wrapped bilinear texel read of all channels into tap.
function texel(tex, u, v) {
  const n = tex.n;
  const x = (u - Math.floor(u)) * n - 0.5;
  const y = (v - Math.floor(v)) * n - 0.5;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const xa = (x0 + n) % n;
  const xb = (x0 + 1 + n) % n;
  const ya = (y0 + n) % n;
  const yb = (y0 + 1 + n) % n;
  const ia = (ya * n + xa) * CH;
  const ib = (ya * n + xb) * CH;
  const ic = (yb * n + xa) * CH;
  const id = (yb * n + xb) * CH;
  const d = tex.d;
  for (let c = 0; c < CH; c++) {
    const top = d[ia + c] + (d[ib + c] - d[ia + c]) * fx;
    const bot = d[ic + c] + (d[id + c] - d[ic + c]) * fx;
    tap[c] = top + (bot - top) * fy;
  }
}

// Studio sky: dark floor, pale ceiling, two soft boxes.
function sky(x, y, z, out) {
  const t = 0.5 + 0.5 * y;
  let r = 0.05 + 0.5 * t * t;
  const box1 = Math.max(0, x * -0.6 + y * 0.6 + z * 0.5);
  const box2 = Math.max(0, x * 0.7 + y * 0.2 + z * 0.68);
  const lobe = box1 ** 14 * 2.2 + box2 ** 18 * 1.2;
  r += lobe;
  out[0] = r * 0.96;
  out[1] = r * 0.98;
  out[2] = r;
}

const env = [0, 0, 0];
const KEY = [0, 0, 0];

// GGX lobe and Schlick weight for light L, view +z: [D*G/(4 nv), fre].
const lobe = [0, 0];
function ggx(N, L, rough, nl, nv) {
  const hx = L[0];
  const hy = L[1];
  const hz = L[2] + 1;
  const hl = Math.hypot(hx, hy, hz);
  const nh = Math.max(0, (N[0] * hx + N[1] * hy + N[2] * hz) / hl);
  const a2 = rough ** 4;
  const dd = nh * nh * (a2 - 1) + 1;
  const k = (rough + 1) ** 2 / 8;
  const G = (nl / (nl * (1 - k) + k)) * (nv / (nv * (1 - k) + k));
  lobe[0] = (a2 / (Math.PI * dd * dd)) * G / (4 * nv);
  lobe[1] = (1 - Math.max(0, hz / hl)) ** 5;
}

// Shade one point from the texel read. N: shading normal, L: light.
function shade(N, L, out) {
  const [r, g, b, , , , rough0, metal, ao] = tap;
  const rough = Math.min(1, Math.max(0.045, rough0));
  const nl = Math.max(0, N[0] * L[0] + N[1] * L[1] + N[2] * L[2]);
  const nv = Math.max(0.02, N[2]);
  ggx(N, L, rough, nl, nv);
  sky(2 * nv * N[0], 2 * nv * N[1], 2 * nv * N[2] - 1, env);
  const amb = 0.35 + 0.35 * N[1];
  const mono = 1 - rough * rough;
  const cols = [r, g, b];
  for (let c = 0; c < 3; c++) {
    const f0 = 0.04 + (cols[c] - 0.04) * metal;
    const F = f0 + (1 - f0) * lobe[1];
    const spec = lobe[0] * F * nl * 3.2;
    const ibl = env[c] * F * mono * (0.4 + 0.6 * nv);
    const diff = cols[c] * (1 - metal) * (nl * 2.4 + amb * 0.9);
    out[c] = (diff + spec * KEY[c] + ibl) * (0.4 + 0.6 * ao);
  }
}

// Filmic-ish tone curve then sRGB.
const tone = (v) => toSrgb8((v * (1 + v / 6)) / (1 + v));

function put(img, i, rgb, a) {
  for (let c = 0; c < 3; c++) {
    const bg = toSrgb8(BG[c]);
    img[i + c] = Math.round(bg + (tone(rgb[c]) - bg) * a);
  }
}

// Light direction for orbit phase p in [0, 1): one full turn.
export function lightAt(p, elev = 0.62) {
  const a = p * Math.PI * 2 + 2.4;
  const ce = Math.cos(elev);
  return [Math.cos(a) * ce, Math.sin(a) * ce, Math.sin(elev)];
}

// Render one frame: sphere left, plane right, each S by S, into img
// (Uint8Array 2*S*S*3). p: loop phase 0..1. tiles: repeats across.
export function renderFrame(tex, S, p, img, tiles = 2) {
  const L = lightAt(p);
  KEY[0] = 1;
  KEY[1] = 0.97;
  KEY[2] = 0.92;
  const W = 2 * S;
  const out = [0, 0, 0];
  const N = [0, 0, 1];
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 3;
      const inSphere = x < S;
      const px = ((inSphere ? x : x - S) + 0.5) / S * 2 - 1;
      const py = 1 - (y + 0.5) / S * 2;
      const hit = inSphere
        ? sphere(tex, px / 0.88, py / 0.88, p, tiles, N)
        : plane(tex, px / 0.88, py / 0.88, tiles, N);
      if (hit <= 0) put(img, i, out, 0);
      else {
        shade(N, L, out);
        put(img, i, out, hit);
      }
    }
  }
}

function plane(tex, x, y, tiles, N) {
  if (Math.abs(x) > 1 || Math.abs(y) > 1) return 0;
  texel(tex, (x * 0.5 + 0.5) * tiles, (0.5 - y * 0.5) * tiles);
  N[0] = tap[3];
  N[1] = tap[4];
  N[2] = tap[5];
  return 1;
}

function sphere(tex, x, y, p, tiles, N) {
  const r2 = x * x + y * y;
  if (r2 >= 1) return 0;
  const z = Math.sqrt(1 - r2);
  const lon = Math.atan2(x, z);
  const lat = Math.asin(y);
  const u = (lon / (Math.PI * 2)) * tiles * 2 + p;
  const v = (0.5 - lat / Math.PI) * tiles;
  texel(tex, u, v);
  const tl = Math.hypot(z, x);
  const T = [z / tl, 0, -x / tl];
  const B = [0, 0, 0]; // n x T, pointing up the sphere
  B[0] = y * T[2] - z * T[1];
  B[1] = z * T[0] - x * T[2];
  B[2] = x * T[1] - y * T[0];
  const nx = tap[3] * T[0] + tap[4] * B[0] + tap[5] * x;
  const ny = tap[3] * T[1] + tap[4] * B[1] + tap[5] * y;
  const nz = tap[3] * T[2] + tap[4] * B[2] + tap[5] * z;
  const nl = Math.hypot(nx, ny, nz);
  N[0] = nx / nl;
  N[1] = ny / nl;
  N[2] = nz / nl;
  return Math.min(1, (1 - Math.sqrt(r2)) * 0.88 * 120);
}
