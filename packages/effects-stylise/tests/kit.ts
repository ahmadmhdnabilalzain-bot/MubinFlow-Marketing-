import {
  marketingRaster, marketingSampleScene, type MarketingRaster,
} from '@payroll/marketing-image-effects';

export const scene = (): MarketingRaster => marketingSampleScene(160, 200);

/** A flat picture of one grey. */
export function flat(w: number, h: number, v: number): MarketingRaster {
  const r = marketingRaster(w, h);
  for (let i = 0; i < r.data.length; i += 4) {
    r.data[i] = v; r.data[i + 1] = v; r.data[i + 2] = v; r.data[i + 3] = 1;
  }
  return r;
}

export function rect(r: MarketingRaster, x0: number, y0: number, x1: number,
  y1: number, v: number): void {
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const i = (y * r.width + x) * 4;
      r.data[i] = v; r.data[i + 1] = v; r.data[i + 2] = v;
    }
  }
}

/** Mean absolute difference of two pictures, 0..1. */
export function diff(a: MarketingRaster, b: MarketingRaster): number {
  let s = 0, n = 0;
  for (let i = 0; i < a.data.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      s += Math.abs((a.data[i + c] ?? 0) - (b.data[i + c] ?? 0)); n++;
    }
  }
  return s / n;
}

export const meanLuma = (r: MarketingRaster): number => {
  let s = 0;
  for (let i = 0; i < r.data.length; i += 4) {
    s += 0.2126 * (r.data[i] ?? 0) + 0.7152 * (r.data[i + 1] ?? 0)
      + 0.0722 * (r.data[i + 2] ?? 0);
  }
  return s / (r.data.length / 4);
};

export const at = (r: MarketingRaster, x: number, y: number):
  [number, number, number] => {
  const i = (y * r.width + x) * 4;
  return [r.data[i] ?? 0, r.data[i + 1] ?? 0, r.data[i + 2] ?? 0];
};

/** The distinct 8-bit colours of a picture. */
export function colours(r: MarketingRaster): Set<string> {
  const out = new Set<string>();
  for (let i = 0; i < r.data.length; i += 4) {
    out.add([0, 1, 2].map((c) => Math.round((r.data[i + c] ?? 0) * 255))
      .join(','));
  }
  return out;
}
