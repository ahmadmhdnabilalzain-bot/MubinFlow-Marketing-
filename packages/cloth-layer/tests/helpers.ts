// A small striped banner picture and a few measures, for the tests.
import { marketingRaster, type MarketingRaster }
  from "@payroll/marketing-image-effects";

/** A banner: warm stripes with a dark band, so folds show. */
export function banner(w = 96, h = 48, shift = 0): MarketingRaster {
  const r = marketingRaster(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const stripe = Math.floor(((x + shift) / w) * 8) % 2;
      const band = y > h * 0.4 && y < h * 0.6 ? 0.25 : 1;
      r.data.set([(0.85 - 0.4 * stripe) * band, (0.55 + 0.2 * stripe) * band,
        (0.2 + 0.5 * stripe) * band, 1], (y * w + x) * 4);
    }
  return r;
}

export const meanDiff = (a: MarketingRaster, b: MarketingRaster): number => {
  let s = 0;
  for (let i = 0; i < a.data.length; i++)
    s += Math.abs(a.data[i]! - b.data[i]!);
  return s / a.data.length;
};

/** Mean colour of pixels that are not the background colour. */
export function covered(r: MarketingRaster,
  bg: readonly [number, number, number]): number {
  let n = 0;
  for (let i = 0; i < r.data.length; i += 4)
    if (Math.abs(r.data[i]! - bg[0]) + Math.abs(r.data[i + 1]! - bg[1])
      + Math.abs(r.data[i + 2]! - bg[2]) > 0.02) n++;
  return n / (r.data.length / 4);
}
