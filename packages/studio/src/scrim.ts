// The panel: the one thing a text clip may put behind its words. The
// soft plate is withdrawn (LEDGER 4ai); what remains is a solid,
// designed panel that belongs to the layout: a radius and padding from
// the type size, a flat colour, one soft shadow. It is off by default;
// type is otherwise made readable by placing, weight, size and a
// graded picture.
import type { Ctx, Safe, StudioNode, Canvas } from './node';
import { p, type PropSpec } from './props';
import { INK_SLACK, safeHeight, safeWidth } from './textkit';
import type { Lang } from './props';

export const PANEL_PROPS: PropSpec[] = [
  p.oneOf('panel', 'solid sets the words on a flat designed panel '
    + 'with a radius and a soft shadow; none leaves the picture alone '
    + '(the default: place the text where the picture is calm).',
  ['none', 'solid'], 'none'),
  p.color('panelColor', 'Colour of the solid panel; text must '
    + 'contrast with it.', { def: '#101114' }),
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
export const padX = (size: number): number => size * 0.8;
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

export interface PanelOpts {
  panel: string;
  panelColor: string;
}

/** The panel for a block of width w and height h (px) centred at y (0
 * to 1 of the safe zone), aligned in the safe width like its text.
 * Nothing when the clip asks for none. */
export function panelFor(
  ctx: Ctx, o: PanelOpts, at: { y: number; w: number; h: number;
    size: number; lang: Lang; align?: 'start' | 'centre' },
  opacity: number,
): StudioNode[] {
  if (o.panel !== 'solid') return [];
  const half = at.w / 2;
  const cx = at.align === 'start'
    ? (at.lang === 'ar' ? ctx.canvas.width - ctx.safe.right - half
      : ctx.safe.left + half)
    : ctx.safe.left + safeWidth(ctx) / 2;
  const cy = ctx.safe.top + safeHeight(ctx) * at.y;
  const w = Math.min(ctx.canvas.width - 2 * 32, at.w + 2 * padX(at.size));
  const h = at.h * INK_SLACK + 2 * padY(at.size) * 0.7;
  // The panel is there before the first word is readable.
  const arrive = Math.min(1, (ctx.frame + 1) / 4);
  return [{ key: 'panel', tag: 'div', style: {
    position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w,
    height: h, background: o.panelColor, opacity: opacity * arrive,
    borderRadius: Math.round(at.size * 0.3),
    boxShadow: `0 ${Math.round(at.size * 0.2)}px `
      + `${Math.round(at.size * 0.6)}px rgba(0,0,0,0.35)` } }];
}
