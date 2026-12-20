// The CPU renderer: fills the sheet's triangles into a picture, near
// ones over far ones. It is the reference for every look, and it is
// what the mount draws, so the live clip and the page agree.
import type { MarketingRaster } from "@payroll/marketing-image-effects";
import { buildMesh, type Mesh } from "./mesh";
import { glassPixel, solidPixel } from "./looks";
import { newRaster, texAt, type Rgb } from "./tex";
import type {
  Cloth, RenderOptions, TextureSource, Vec3,
} from "./types";

const BG: Rgb = [0.93, 0.92, 0.9];
type Shade = (u: number, v: number, n: Vec3) => Rgb;

export const textureAt = (s: TextureSource, t: number): MarketingRaster =>
  typeof s === "function" ? s(t) : s;

function put(out: MarketingRaster, x: number, y: number, c: Rgb): void {
  const i = (y * out.width + x) * 4;
  out.data[i] = c[0]; out.data[i + 1] = c[1]; out.data[i + 2] = c[2];
  out.data[i + 3] = 1;
}

function bounds(m: Mesh, t: number, w: number, h: number): number[] {
  const a = m.tri[t * 3]!, b = m.tri[t * 3 + 1]!, c = m.tri[t * 3 + 2]!;
  return [Math.max(0, Math.floor(Math.min(m.sx[a]!, m.sx[b]!, m.sx[c]!))),
    Math.min(w - 1, Math.ceil(Math.max(m.sx[a]!, m.sx[b]!, m.sx[c]!))),
    Math.max(0, Math.floor(Math.min(m.sy[a]!, m.sy[b]!, m.sy[c]!))),
    Math.min(h - 1, Math.ceil(Math.max(m.sy[a]!, m.sy[b]!, m.sy[c]!)))];
}

function fill(out: MarketingRaster, depth: Float32Array, m: Mesh,
  t: number, shade: Shade): void {
  const a = m.tri[t * 3]!, b = m.tri[t * 3 + 1]!, c = m.tri[t * 3 + 2]!;
  const [x0, x1, y0, y1] = bounds(m, t, out.width, out.height) as
    [number, number, number, number];
  const den = (m.sy[b]! - m.sy[c]!) * (m.sx[a]! - m.sx[c]!)
    + (m.sx[c]! - m.sx[b]!) * (m.sy[a]! - m.sy[c]!);
  if (Math.abs(den) < 1e-9) return;
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const px = x + 0.5 - m.sx[c]!, py = y + 0.5 - m.sy[c]!;
      const l1 = ((m.sy[b]! - m.sy[c]!) * px
        + (m.sx[c]! - m.sx[b]!) * py) / den;
      const l2 = ((m.sy[c]! - m.sy[a]!) * px
        + (m.sx[a]! - m.sx[c]!) * py) / den;
      const l3 = 1 - l1 - l2;
      if (l1 < -1e-4 || l2 < -1e-4 || l3 < -1e-4) continue;
      const z = l1 * m.z[a]! + l2 * m.z[b]! + l3 * m.z[c]!;
      if (z < depth[y * out.width + x]!) continue;
      depth[y * out.width + x] = z;
      const w3 = (arr: Float32Array, s = 1, k = 0) => l1 * arr[a * s + k]!
        + l2 * arr[b * s + k]! + l3 * arr[c * s + k]!;
      put(out, x, y, shade(w3(m.u), w3(m.v),
        [w3(m.n, 3, 0), w3(m.n, 3, 1), w3(m.n, 3, 2)]));
    }
}

function line(out: MarketingRaster, m: Mesh, a: number, b: number,
  col: Rgb): void {
  const dx = m.sx[b]! - m.sx[a]!, dy = m.sy[b]! - m.sy[a]!;
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy)));
  for (let s = 0; s <= n; s++) {
    const x = Math.round(m.sx[a]! + (dx * s) / n);
    const y = Math.round(m.sy[a]! + (dy * s) / n);
    if (x >= 0 && y >= 0 && x < out.width && y < out.height)
      put(out, x, y, col);
  }
}

function wire(out: MarketingRaster, m: Mesh, col: Rgb): void {
  for (let t = 0; t < m.tri.length; t += 3) {
    line(out, m, m.tri[t]!, m.tri[t + 1]!, col);
    line(out, m, m.tri[t + 1]!, m.tri[t + 2]!, col);
  }
}

function shader(o: RenderOptions, img: MarketingRaster, bg: Rgb): Shade {
  if (o.look === "glass")
    return (u, v, n) => glassPixel(img, u, v, n, bg, o);
  if (o.look === "wireframe") return (u, v) => {
    const c = texAt(img, u, v);
    return [bg[0] + (c[0] - bg[0]) * 0.18, bg[1] + (c[1] - bg[1]) * 0.18,
      bg[2] + (c[2] - bg[2]) * 0.18];
  };
  return (u, v, n) => solidPixel(img, u, v, n, o);
}

/** One frame of the sheet at time `t` (video textures read it). */
export function renderCloth(c: Cloth, tex: TextureSource,
  o: RenderOptions, t = 0): MarketingRaster {
  const out = newRaster(o.width, o.height), bg = o.background ?? BG;
  const depth = new Float32Array(o.width * o.height).fill(-Infinity);
  for (let i = 0; i < o.width * o.height; i++)
    put(out, i % o.width, Math.floor(i / o.width), bg);
  const m = buildMesh(c, o.width, o.height);
  const sh = shader(o, textureAt(tex, t), bg);
  for (let q = 0; q < m.tri.length / 3; q++) fill(out, depth, m, q, sh);
  if (o.look === "wireframe") wire(out, m, o.wire ?? [0.1, 0.12, 0.16]);
  return out;
}
