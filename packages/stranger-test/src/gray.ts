// Grey images as floats: render on white, resize, blur.
import { renderPng } from "@payroll/marketing-vector-kit";

/** Luminance 0 (black) to 255 (white), row by row. */
export type Gray = { w: number; h: number; px: Float32Array };

/** Render the SVG to a given height on white, as grey. */
export async function renderGray(svg: string, heightPx: number):
  Promise<Gray> {
  const r = await renderPng(svg, heightPx, "#ffffff");
  const px = new Float32Array(r.width * r.height);
  for (let i = 0; i < px.length; i++) {
    const o = i * 4, d = r.rgba;
    px[i] = 0.299 * d[o]! + 0.587 * d[o + 1]! + 0.114 * d[o + 2]!;
  }
  return { w: r.width, h: r.height, px };
}

function at(g: Gray, x: number, y: number): number {
  const cx = Math.min(g.w - 1, Math.max(0, x));
  const cy = Math.min(g.h - 1, Math.max(0, y));
  return g.px[cy * g.w + cx]!;
}

function bilinear(g: Gray, fx: number, fy: number): number {
  const x0 = Math.floor(fx), y0 = Math.floor(fy);
  const tx = fx - x0, ty = fy - y0;
  const top = at(g, x0, y0) * (1 - tx) + at(g, x0 + 1, y0) * tx;
  const bot = at(g, x0, y0 + 1) * (1 - tx) + at(g, x0 + 1, y0 + 1) * tx;
  return top * (1 - ty) + bot * ty;
}

/** Mean over the source cells a destination cell covers. */
function area(g: Gray, x0: number, x1: number, y0: number, y1: number):
  number {
  let sum = 0, wsum = 0;
  for (let y = Math.floor(y0); y < Math.ceil(y1); y++) {
    const wy = Math.min(y + 1, y1) - Math.max(y, y0);
    for (let x = Math.floor(x0); x < Math.ceil(x1); x++) {
      const w = wy * (Math.min(x + 1, x1) - Math.max(x, x0));
      sum += at(g, x, y) * w; wsum += w;
    }
  }
  return sum / wsum;
}

/** Resize: area mean when shrinking, bilinear when enlarging. */
export function resize(g: Gray, w: number, h: number): Gray {
  const px = new Float32Array(w * h);
  const sx = g.w / w, sy = g.h / h;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      px[y * w + x] = sx >= 1 && sy >= 1
        ? area(g, x * sx, (x + 1) * sx, y * sy, (y + 1) * sy)
        : bilinear(g, (x + 0.5) * sx - 0.5, (y + 0.5) * sy - 0.5);
    }
  }
  return { w, h, px };
}

function kernel(sigma: number): Float32Array {
  const r = Math.max(1, Math.ceil(sigma * 3));
  const k = new Float32Array(2 * r + 1);
  let sum = 0;
  for (let i = -r; i <= r; i++) {
    k[i + r] = Math.exp(-(i * i) / (2 * sigma * sigma));
    sum += k[i + r]!;
  }
  return k.map((v) => v / sum);
}

function pass(g: Gray, k: Float32Array, vertical: boolean): Gray {
  const r = (k.length - 1) / 2, px = new Float32Array(g.px.length);
  for (let y = 0; y < g.h; y++) {
    for (let x = 0; x < g.w; x++) {
      let s = 0;
      for (let i = -r; i <= r; i++) {
        s += k[i + r]! * (vertical ? at(g, x, y + i) : at(g, x + i, y));
      }
      px[y * g.w + x] = s;
    }
  }
  return { w: g.w, h: g.h, px };
}

/** Gaussian blur of `sigma` px (edges repeat). */
export function blur(g: Gray, sigma: number): Gray {
  const k = kernel(sigma);
  return pass(pass(g, k, false), k, true);
}

/** The darkest value: how strong the ink still is. */
export function darkest(g: Gray): number {
  let m = 255;
  for (const v of g.px) if (v < m) m = v;
  return m;
}
