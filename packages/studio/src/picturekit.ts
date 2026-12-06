// Picture maths: cover fit, source frame, contrast and scrim.
import type { Ctx, SourceInfo } from './node';

export const srgbToLinear = (g: number): number =>
  g <= 0.04045 ? g / 12.92 : ((g + 0.055) / 1.055) ** 2.4;

export const linearToSrgb = (l: number): number =>
  l <= 0.0031308 ? l * 12.92 : 1.055 * l ** (1 / 2.4) - 0.055;

/** WCAG contrast ratio of two relative luminances (0..1). */
export const contrastRatio = (a: number, b: number): number =>
  (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/**
 * Opacity of a black scrim (light text) or white scrim (dark text)
 * that makes text of `textGray` reach `target` contrast over a
 * picture whose worst gray in the text zone is `bgGray`. Grays are
 * sRGB-encoded 0..1; a scrim blends in the encoded space, as CSS does.
 */
/** Headroom over the target: the measured grays are a 64 x 64 sample
 * of the picture, and the push moves it a little. */
export const SCRIM_MARGIN = 1.15;

export function scrimAlpha(
  bgGray: number, textGray: number, target: number,
): number {
  const tl = srgbToLinear(textGray);
  const light = textGray >= 0.5;
  for (let a = 0; a <= 1.0001; a += 0.005) {
    const g = light ? bgGray * (1 - a) : bgGray + (1 - bgGray) * a;
    if (contrastRatio(tl, srgbToLinear(g)) >= target) return Math.min(a, 1);
  }
  return 1;
}

export interface Fit {
  width: number;
  height: number;
  left: number;
  top: number;
}

/** Cover fit of a source on a canvas, centred, before any push. */
export function coverFit(
  sw: number, sh: number, cw: number, ch: number, fx = 0.5, fy = 0.5,
): Fit {
  const k = Math.max(cw / sw, ch / sh);
  const width = sw * k;
  const height = sh * k;
  return { width, height, left: (cw - width) * fx, top: (ch - height) * fy };
}

/** The part of the source a cover fit shows, in source pixels. */
export function visibleCrop(
  sw: number, sh: number, cw: number, ch: number, fx = 0.5, fy = 0.5,
): { x: number; y: number; w: number; h: number } {
  const k = Math.max(cw / sw, ch / sh);
  const w = cw / k;
  const h = ch / k;
  return { x: (sw - w) * fx, y: (sh - h) * fy, w, h };
}

/** URL of the picture to show at local frame f of a clip. */
export function sourceUrl(si: SourceInfo, ctx: Ctx, frame: number): string {
  if (si.kind !== 'footage' && si.kind !== 'sequence') return si.url;
  const i = Math.min(si.count, Math.max(1,
    1 + Math.floor((frame / ctx.fps) * si.fps + 1e-6)));
  return `${si.dir}/${String(i).padStart(5, '0')}.${si.ext}`;
}

export function need(ctx: Ctx, id: string): SourceInfo {
  const si = ctx.sources[id];
  if (!si) throw new Error(`source "${id}" is not in the composition`);
  return si;
}
