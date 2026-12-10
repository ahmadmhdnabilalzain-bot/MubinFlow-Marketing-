// Makes a picture tile with no visible seam, and measures how well a
// picture tiles. Written from the behaviour of the "Seamless" option
// of the public tool: both axes or one, and a check on the result.
import { makeRaster, wrapIndex, type Raster } from "./raster";

export type Axes = "both" | "x" | "y";

/** 0 at the border, 1 in the middle, a straight rise between. */
const tent = (i: number, n: number) => 1 - Math.abs((2 * (i + 0.5)) / n - 1);
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Weight of the original: 0 on the tile's edges, so every edge pixel
 * comes from the half-shifted copy, which is smooth across the wrap. */
function weight(x: number, y: number, r: Raster, axes: Axes): number {
  // An axis that need not tile puts no limit on either copy.
  const tx = axes === "y" ? 1 : tent(x, r.w);
  const ty = axes === "x" ? 1 : tent(y, r.h);
  const good = smooth(Math.min(tx, ty));
  const other = smooth(Math.min(axes === "y" ? 1 : 1 - tx,
    axes === "x" ? 1 : 1 - ty));
  return good + other === 0 ? 0 : good / (good + other);
}

/** Cross-fades the picture with a copy shifted by half a tile. */
export function makeSeamless(r: Raster, axes: Axes = "both"): Raster {
  const o = makeRaster(r.w, r.h);
  const sx = axes === "y" ? 0 : r.w >> 1;
  const sy = axes === "x" ? 0 : r.h >> 1;
  for (let y = 0; y < r.h; y++) {
    for (let x = 0; x < r.w; x++) {
      const m = weight(x, y, r, axes);
      const a = (y * r.w + x) * 4;
      const b = wrapIndex(r, x + sx, y + sy);
      for (let k = 0; k < 4; k++) {
        o.data[a + k] = r.data[a + k]! * m + r.data[b + k]! * (1 - m);
      }
    }
  }
  return o;
}

function diff(r: Raster, a: number, b: number): number {
  let d = 0;
  for (let k = 0; k < 3; k++) d += Math.abs(r.data[a + k]! - r.data[b + k]!);
  return d / 3;
}

/** How much worse the wrap-around join is than an ordinary join in
 * the picture: 1 is no worse (invisible), 3 is a plain seam. Tested
 * per axis the picture is asked to tile on. */
export function seamScore(r: Raster, axes: Axes = "both"): number {
  const edge = (horizontal: boolean): [number, number] => {
    const n = horizontal ? r.h : r.w, len = horizontal ? r.w : r.h;
    let seam = 0, inner = 0;
    for (let i = 0; i < n; i++) {
      const at = (c: number) => horizontal ? (i * r.w + c) * 4
        : (c * r.w + i) * 4;
      seam += diff(r, at(len - 1), at(0));
      for (let c = 0; c < len - 1; c++) inner += diff(r, at(c), at(c + 1));
    }
    return [seam / n, inner / (n * (len - 1))];
  };
  const parts = (axes === "y" ? [] : [edge(true)])
    .concat(axes === "x" ? [] : [edge(false)]);
  const seam = parts.reduce((s, p) => s + p[0], 0);
  const inner = parts.reduce((s, p) => s + p[1], 0);
  return seam / Math.max(inner, 1);
}

/** The picture repeated n by n, to look at a seam with. */
export function tilePreview(r: Raster, n = 2): Raster {
  const o = makeRaster(r.w * n, r.h * n);
  for (let y = 0; y < o.h; y++) {
    for (let x = 0; x < o.w; x++) {
      const a = (y * o.w + x) * 4, b = ((y % r.h) * r.w + (x % r.w)) * 4;
      o.data.set(r.data.subarray(b, b + 4), a);
    }
  }
  return o;
}
