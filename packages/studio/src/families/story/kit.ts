// Shared drawing of the story family: one palette, one grid and one way
// of arriving, so the beats of a short film look like one piece.
import { bezier } from '../../core';
import type { Ctx, StudioNode, StyleValue } from '../../node';
import { p, type Lang, type PropSpec } from '../../props';
import { contrastRatio, srgbToLinear } from '../../picturekit';
import { safeWidth, textStyle } from '../../textkit';
import { wrapWords, widthOf } from '../type-in-motion/kit';

export interface Look { ground: string; ink: string; accent: string }

export const LOOK_PROPS: PropSpec[] = [
  p.color('ground', 'The brand ground colour.', { def: '#10151c' }),
  p.color('ink', 'The brand text colour.', { def: '#f4f6f8' }),
  p.color('accent', 'The one accent colour.', { def: '#f7c948' }),
];
export const EXIT_PROP = p.int('exitFrames',
  'Frames in which the beat lifts and fades away; 0 to hold.',
  { def: 6, min: 0, max: 30 });

/** Where the words end and the drawn moment begins and ends, px. */
export const GRID = { words: 292, stage: 668, floor: 1240 };

const rgb = (h: string): number[] => [1, 3, 5]
  .map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number): string => {
  const y = rgb(b);
  return `#${rgb(a).map((v, i) => Math.round(v + ((y[i] ?? 0) - v) * t)
    .toString(16).padStart(2, '0')).join('')}`;
};
export const alpha = (h: string, a: number): string =>
  `rgba(${rgb(h).join(',')},${a})`;
const lum = (h: string): number => {
  const [r = 0, g = 0, b = 0] = rgb(h).map((v) => srgbToLinear(v / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** Of two colours, the one that reads better on `on`. */
export const readable = (on: string, a: string, b: string): string =>
  contrastRatio(lum(a), lum(on)) >= contrastRatio(lum(b), lum(on)) ? a : b;
export const reads = (on: string, c: string): boolean =>
  contrastRatio(lum(c), lum(on)) >= 4.5;

export const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
/** A decelerating arrival from frame `at` over `dur` frames. */
export const arrive = (f: number, at: number, dur = 14): number =>
  bezier([0.16, 1, 0.3, 1], clamp01((f - at) / dur));
/** The same with a small overshoot, for cards and bubbles. */
export const spring = (f: number, at: number, dur = 16): number =>
  bezier([0.3, 1.4, 0.5, 1], clamp01((f - at) / dur));
export const shown = (f: number, at: number): number =>
  clamp01((f - at) / 6);

/** Start frames given as "4,30,58". */
export const framesOf = (s: string | undefined): number[] =>
  (s ?? '').split(',').map(Number).filter((n) => Number.isFinite(n));

/** The lift and fade of the whole beat at its end. */
export function leaving(ctx: Ctx, frames: number): Record<string,
StyleValue> {
  if (!frames) return {};
  const t = clamp01((ctx.frame - (ctx.length - 1 - frames)) / frames);
  const k = bezier([0.4, 0, 1, 1], t);
  return { opacity: 1 - k, transform: `translate(0px, ${-70 * k}px)` };
}

/** A layer's parts are named after it, so no two share a key. */
const under = (key: string, n: StudioNode): StudioNode => ({ ...n,
  key: `${key}.${n.key}`,
  ...(n.children ? { children: n.children.map((c) => under(key, c)) }
    : {}) });

export const layer = (ctx: Ctx, key: string, children: StudioNode[],
  style: Record<string, StyleValue> = {}): StudioNode => ({ key, tag: 'div',
  children: children.map((c) => under(key, c)),
  style: { position: 'absolute', left: 0, top: 0,
    width: ctx.canvas.width, height: ctx.canvas.height, ...style } });

export const box = (key: string, x: number, y: number, w: number,
  h: number, style: Record<string, StyleValue> = {},
  children?: StudioNode[]): StudioNode => ({ key, tag: 'div',
  ...(children ? { children } : {}),
  style: { position: 'absolute', left: x, top: y, width: w, height: h,
    ...style } });

export interface LineOpts {
  lang: Lang; size: number; color: string; weight?: number;
  align?: 'start' | 'centre' | 'end'; tracking?: number;
}
const side = (o: LineOpts): string => (o.align === 'centre' ? 'center'
  : (o.align === 'end') === (o.lang === 'ar') ? 'left' : 'right');

/** One line of read text at x, y in a box of width w. */
export function line(ctx: Ctx, key: string, text: string, x: number,
  y: number, w: number, o: LineOpts): StudioNode {
  const weight = o.weight ?? 700;
  return { key, tag: 'div', text, lang: o.lang, ink: true,
    dir: o.lang === 'ar' ? 'rtl' : 'ltr',
    style: { ...textStyle(ctx, o.lang, o.size, { color: o.color, weight,
      tracking: o.tracking ?? 0, lineHeight: 1.25 }), position: 'absolute',
    left: x, top: y, width: w, textAlign: side(o) } };
}

export const wide = (ctx: Ctx, t: string, o: Pick<LineOpts, 'lang' | 'size'
  | 'weight'>): number => widthOf(ctx, t, o.lang, o.size, o.weight ?? 700);

/** A text as lines no wider than `w`. */
export const lines = (ctx: Ctx, t: string, w: number,
  o: Pick<LineOpts, 'lang' | 'size' | 'weight'>): string[] =>
  wrapWords(ctx, t.split(/\s+/).filter(Boolean), o.lang, o.size, w,
    o.size * 0.26, o.weight ?? 700).map((l) => l.join(' '));

/** How far down a moment of height `h` sits, so the stage is balanced. */
export const sit = (h: number): number =>
  Math.round(Math.max(0, GRID.floor - GRID.stage - h) * 0.55);

/** A soft band of light that crosses a surface again and again. */
export const glare = (ctx: Ctx, w: number, h: number): StudioNode =>
  box('glare', ((ctx.frame * 8) % 1900) - 400, -100, w, h + 200, {
    transform: 'rotate(14deg)', background: 'linear-gradient(90deg, '
      + 'rgba(255,255,255,0), rgba(255,255,255,0.07), '
      + 'rgba(255,255,255,0))' });

export const room = (ctx: Ctx): number => safeWidth(ctx);
/** The surface a card is drawn on. */
export const surface = (l: Look): string => mix(l.ground, l.ink, 0.085);
export const muted = (l: Look): string => mix(l.ink, l.ground, 0.3);
export const shadow = '0 30px 80px rgba(0,0,0,0.38), '
  + '0 4px 14px rgba(0,0,0,0.3)';
export const hair = (l: Look): string => `1.5px solid ${alpha(l.ink, 0.09)}`;
