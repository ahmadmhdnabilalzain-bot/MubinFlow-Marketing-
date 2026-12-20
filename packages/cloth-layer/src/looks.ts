// How one pixel of the sheet is coloured in each look. The shading
// is plain Lambert plus a highlight; nothing here is copied from any
// other product.
import type { MarketingRaster } from "@payroll/marketing-image-effects";
import { mix, texAt, type Rgb } from "./tex";
import type { RenderOptions, Vec3 } from "./types";

export const LIGHT: Vec3 = [-0.4, -0.5, 0.77];

const norm = (v: Vec3): Vec3 => {
  const d = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / d, v[1] / d, v[2] / d];
};
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** The sheet's own colour in the solid look, lit and folded. */
export function solidPixel(t: MarketingRaster, u: number, v: number,
  nrm: Vec3, o: RenderOptions): Rgb {
  const l = norm(o.light ?? LIGHT), c = texAt(t, u, v);
  const d = Math.abs(dot(norm(nrm), l)), lit = 0.38 + 0.72 * d;
  const back = nrm[2] >= 0 ? 1 : 0.72;
  return [c[0] * lit * back, c[1] * lit * back, c[2] * lit * back];
}

/** Glass: the picture seen through the sheet, bent by its folds, over
 * the background, with a highlight and a brighter rim. */
export function glassPixel(t: MarketingRaster, u: number, v: number,
  nrm: Vec3, bg: Rgb, o: RenderOptions): Rgb {
  const l = norm(o.light ?? LIGHT), n = norm(nrm), b = o.bend ?? 14;
  const c = texAt(t, u + (n[0] * b) / t.width, v + (n[1] * b) / t.height);
  const h = norm([l[0], l[1], l[2] + 1]);
  const spec = Math.pow(Math.max(0, dot(n, h)), 36) * 0.9;
  const rim = Math.pow(1 - Math.abs(n[2]), 2) * 0.35;
  const g = (i: 0 | 1 | 2) => Math.min(1, mix(bg[i], c[i], 0.5) + spec + rim);
  return [g(0), g(1), g(2)];
}
