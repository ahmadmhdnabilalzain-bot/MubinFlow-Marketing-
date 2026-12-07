// The matte of a luma wipe: a seeded noise picture, as an SVG image
// the page draws, thresholded by the share k that has arrived. The
// noise is feTurbulence, which is seeded and has no clock, so the
// same seed and k are the same pixels on every machine.
import type { Canvas, StyleValue } from '../../node';
import { fx } from './kit';

export const MATTES = ['cloud', 'grain', 'streaks'] as const;
export type Matte = typeof MATTES[number];

export interface MatteSpec {
  matte: Matte;
  seed: number;
  softness: number;
  scale: number;
  mirror: boolean;
}

/** Base frequency of the noise for each matte, per pixel. */
function frequency(m: Matte, scale: number): string {
  const s = 1 / scale;
  if (m === 'grain') return `${fx(0.07 * s)}`;
  if (m === 'streaks') return `${fx(0.0015 * s)} ${fx(0.018 * s)}`;
  return `${fx(0.0028 * s)}`;
}

/** Threshold of the noise at k: nothing is in at 0, all of it at 1.
 * The noise lies between about 0.1 and 0.9, and the edge is two
 * softnesses wide, so the range is widened by that. */
export function threshold(k: number, softness: number): number {
  return 0.1 + Math.min(1, Math.max(0, k)) * (0.8 + softness * 2);
}

/** The SVG of the matte: alpha is 1 where the new picture shows. */
export function matteSvg(
  s: MatteSpec, k: number, w: number, h: number,
): string {
  const slope = 1 / (s.softness * 2);
  const off = fx(threshold(k, s.softness) * slope);
  const flip = s.mirror
    ? `<g transform="translate(${w} 0) scale(-1 1)">` : '<g>';
  const noise = `<feTurbulence type="fractalNoise" `
    + `baseFrequency="${frequency(s.matte, s.scale)}" numOctaves="4" `
    + `seed="${Math.round(s.seed)}"/>`;
  const alpha = `<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 `
    + `0 0 0 0 0 0 ${fx(-slope)} 0 0 0 ${off}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" `
    + `height="${h}" viewBox="0 0 ${w} ${h}"><filter id="m" x="0" y="0" `
    + `width="100%" height="100%" color-interpolation-filters="sRGB">`
    + `${noise}${alpha}</filter>${flip}<rect width="${w}" `
    + `height="${h}" filter="url(#m)"/></g></svg>`;
}

type Style = Record<string, StyleValue>;

export function matteImage(s: MatteSpec, k: number, c: Canvas): Style {
  const svg = matteSvg(s, k, c.width, c.height);
  const url = `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
  return { maskImage: url, WebkitMaskImage: url, maskMode: 'alpha',
    maskSize: '100% 100%', WebkitMaskSize: '100% 100%' };
}
