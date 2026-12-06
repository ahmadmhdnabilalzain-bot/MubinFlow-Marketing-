// The scrim: a soft plate behind a block of text, sized to the block
// and darkened by what the picture measured behind it. It is part of
// the text clip, so it follows the text (in position and in time).
import type { Ctx, Safe, StudioNode, Canvas } from './node';
import { p, type PropSpec } from './props';
import { INK_SLACK, safeHeight, safeWidth } from './textkit';
import type { Lang } from './props';
import { scrimAlpha, SCRIM_MARGIN } from './picturekit';

export const SCRIM_PROPS: PropSpec[] = [
  p.oneOf('scrim', 'auto puts a soft plate behind the text, darkened by '
    + 'what the picture under it measured; none leaves the picture alone '
    + '(for type on a plain ground).', ['auto', 'none'], 'auto'),
  p.num('contrast', 'Contrast ratio the plate must reach behind the '
    + 'text. 7 holds on textured pictures; 4.5 is the floor.',
  { def: 7, min: 3, max: 12 }),
];

export interface Band {
  /** Fractions 0..1 of the canvas height, plate included. */
  y0: number;
  y1: number;
  /** The same for the text alone (clearance between clips). */
  i0: number;
  i1: number;
}

export interface Env {
  canvas: Canvas;
  safe: Safe;
}

/** Padding of a plate around its block, in px for a text size. */
export const padX = (size: number): number => size * 0.9;
export const padY = (size: number): number => size * 0.7;

/** Vertical band of a block centred at y (0..1 of the safe zone). */
export function bandOf(
  env: Env, y: number, textHeight: number, size: number,
): Band {
  const safeH = env.canvas.height - env.safe.top - env.safe.bottom;
  const cy = env.safe.top + safeH * y;
  const h = textHeight * INK_SLACK + 2 * padY(size);
  const t = (textHeight * INK_SLACK) / 2;
  return { y0: Math.max(0, (cy - h / 2) / env.canvas.height),
    y1: Math.min(1, (cy + h / 2) / env.canvas.height),
    i0: (cy - t) / env.canvas.height, i1: (cy + t) / env.canvas.height };
}

export interface BlockBox {
  /** Centre and size of the text block, canvas px. */
  cx: number;
  cy: number;
  w: number;
  h: number;
}

const grayOf = (hex: string): number => {
  const v = (i: number) => parseInt(hex.slice(i, i + 2), 16) / 255;
  return 0.2126 * v(1) + 0.7152 * v(3) + 0.0722 * v(5);
};

/** The plate nodes for a block, or none when the clip asks for none or
 * nothing was measured behind it (no picture under the text). */
export function plate(
  ctx: Ctx, box: BlockBox, o: { scrim: string; contrast: number;
    color: string; opacity: number; size: number },
): StudioNode[] {
  const g = ctx.derived[`${ctx.clipId}.gray`];
  if (o.scrim === 'none' || g === undefined) return [];
  const textGray = grayOf(o.color);
  const a = scrimAlpha(g, textGray, o.contrast * SCRIM_MARGIN);
  if (a <= 0) return [];
  const rgb = textGray >= 0.5 ? '0,0,0' : '255,255,255';
  const w = box.w + 2 * padX(o.size);
  const h = box.h * INK_SLACK + 2 * padY(o.size);
  const fx = (padX(o.size) / w) * 100;
  const fy = (padY(o.size) / h) * 100;
  const edge = (to: string, f: number) => `linear-gradient(to ${to}, `
    + `transparent 0%, #000 ${f}%, #000 ${100 - f}%, transparent 100%)`;
  return [{ key: 'plate', tag: 'div', style: {
    position: 'absolute', left: box.cx - w / 2, top: box.cy - h / 2,
    width: w, height: h, opacity: o.opacity,
    background: `rgba(${rgb},${a})`,
    backdropFilter: `blur(${Math.max(2, o.size * 0.02)}px)`,
    maskImage: `${edge('right', fx)}, ${edge('bottom', fy)}`,
    maskComposite: 'intersect',
    WebkitMaskComposite: 'source-in' } }];
}

export interface PlateOpts {
  scrim: string;
  contrast: number;
  color: string;
}

/** Plate for a block of width w and height h (px) centred at y (0..1 of
 * the safe zone), aligned in the safe width like its text. */
export function plateFor(
  ctx: Ctx, o: PlateOpts, at: { y: number; w: number; h: number;
    size: number; lang: Lang; align?: 'start' | 'centre' },
  opacity: number,
): StudioNode[] {
  const half = at.w / 2;
  const cx = at.align === 'start'
    ? (at.lang === 'ar' ? ctx.canvas.width - ctx.safe.right - half
      : ctx.safe.left + half)
    : ctx.safe.left + safeWidth(ctx) / 2;
  const cy = ctx.safe.top + safeHeight(ctx) * at.y;
  // The plate is there before the first word is readable.
  const arrive = Math.min(1, (ctx.frame + 1) / 4);
  return plate(ctx, { cx, cy, w: at.w, h: at.h }, { ...o, size: at.size,
    opacity: opacity * arrive });
}
