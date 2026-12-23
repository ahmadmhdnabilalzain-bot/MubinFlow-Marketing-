// Pixel stretch: where the picture crosses a brightness line, the pixel
// found there is smeared on along the row or column, as if the
// picture had been pulled like warm sugar.
import type { MarketingRaster } from '@payroll/marketing-image-effects';
import { copy, luma, px, rng, svgOpen } from './kit';
import type { StyliseResult } from './types';

export type StretchDirection = 'right' | 'left' | 'down' | 'up';

export interface StretchOptions {
  direction?: StretchDirection;
  /** Luminance a pixel must pass to start a stretch. */
  threshold?: number;
  /** Start on pixels darker than the threshold instead. */
  dark?: boolean;
  /** Longest and shortest stretch, as shares of the picture side. */
  maxLength?: number;
  minLength?: number;
  /** Lines moved together, so the streaks are bars and not hairs. */
  band?: number;
  /** Share of the pixels that pass the threshold which really start. */
  density?: number;
  seed?: number;
}

const DEFAULTS = { direction: 'right' as StretchDirection, threshold: 0.5,
  dark: false, maxLength: 0.5, minLength: 0.1, band: 6, density: 0.35,
  seed: 5 };

/** Maps a position along the stretch (u) and across it (v) to x, y. */
function mapper(d: StretchDirection, w: number, h: number):
  (u: number, v: number) => [number, number] {
  if (d === 'right') return (u, v) => [u, v];
  if (d === 'left') return (u, v) => [w - 1 - u, v];
  if (d === 'down') return (u, v) => [v, u];
  return (u, v) => [v, h - 1 - u];
}

export function pixelStretch(src: MarketingRaster,
  o: StretchOptions = {}): StyliseResult {
  const k = { ...DEFAULTS, ...o };
  // A band under one line, or not a whole one, would never move on.
  k.band = Math.max(1, Math.round(k.band) || DEFAULTS.band);
  const out = copy(src), rand = rng(k.seed);
  const along = k.direction === 'right' || k.direction === 'left'
    ? src.width : src.height;
  const across = along === src.width ? src.height : src.width;
  const at = mapper(k.direction, src.width, src.height);
  let streaks = 0;
  for (let v0 = 0; v0 < across; v0 += k.band) {
    for (let u = 0; u < along; u++) {
      const [x, y] = at(u, v0);
      const hit = luma(px(src, x, y)) > k.threshold !== k.dark;
      if (!hit || rand() > k.density) continue;
      const len = Math.max(0, Math.round((k.minLength + rand()
        * (k.maxLength - k.minLength)) * along));
      smear(src, out, at, u, v0, Math.min(len, along - u - 1), k.band,
        across);
      streaks++;
      u += len;
    }
  }
  return { raster: out, svg: svgOpen(src.width, src.height, '#000')
    + '</svg>', marks: [], info: { streaks } };
}

function smear(src: MarketingRaster, out: MarketingRaster,
  at: (u: number, v: number) => [number, number], u: number, v0: number,
  len: number, band: number, across: number): void {
  for (let v = v0; v < Math.min(across, v0 + band); v++) {
    const [sx, sy] = at(u, v), c = px(src, sx, sy);
    for (let s = 1; s <= len; s++) {
      const [x, y] = at(u + s, v), i = (y * out.width + x) * 4;
      out.data[i] = c[0]; out.data[i + 1] = c[1]; out.data[i + 2] = c[2];
    }
  }
}
