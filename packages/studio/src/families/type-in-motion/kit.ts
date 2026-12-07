// Shared pieces of the type effects: the curves, word wrapping from
// measured widths (the page's own shaping, so Arabic is never split),
// the clipped slot a line rises out of, and colour mixing.
import { bezier, type Bezier } from '../../core';
import type { Ctx, StudioNode } from '../../node';
import type { Lang } from '../../props';
import { cssFamily, pickFont } from '../../textkit';

export const CURVES = {
  expo: [0.16, 1, 0.3, 1],
  decelerate: [0, 0, 0.3, 1],
  standard: [0.2, 0, 0, 1],
} as const satisfies Record<string, Bezier>;
export type CurveName = keyof typeof CURVES;
export const CURVE_NAMES = Object.keys(CURVES) as CurveName[];
export const curve = (name: CurveName, p: number): number =>
  bezier(CURVES[name], p);

/** Exits leave quicker than they arrive and never overshoot. */
export const EXIT: Bezier = [0.4, 0, 1, 1];
/** The pill and other travelling marks slide on this. */
export const SLIDE: Bezier = [0.2, 0, 0, 1];

export const unit = (v: number): number => Math.min(1, Math.max(0, v));

/** Width in px of a run of text, as the page measures it. */
export function widthOf(
  ctx: Ctx, text: string, lang: Lang, size: number, weight = 700,
): number {
  const font = pickFont(ctx.fonts, lang, weight);
  return ctx.measure(text, cssFamily(font), font.weight, size * font.scale);
}

/** Greedy wrap of words into lines no wider than maxW. A word is never
 * broken: a word wider than maxW takes a line to itself. */
export function wrapWords(
  ctx: Ctx, words: readonly string[], lang: Lang, size: number,
  maxW: number, gap: number, weight = 700,
): string[][] {
  const lines: string[][] = [];
  let used = 0;
  for (const w of words) {
    const wide = widthOf(ctx, w, lang, size, weight);
    const last = lines[lines.length - 1];
    if (last && used + gap + wide <= maxW) {
      last.push(w);
      used += gap + wide;
    } else {
      lines.push([w]);
      used = wide;
    }
  }
  return lines;
}

/** wrapWords, then narrowed to the least width that keeps the same
 * number of lines, so no line is left with a single stray word. */
export function balancedWrap(
  ctx: Ctx, words: readonly string[], lang: Lang, size: number,
  maxW: number, gap: number, weight = 700,
): string[][] {
  const first = wrapWords(ctx, words, lang, size, maxW, gap, weight);
  let lo = 0;
  let hi = maxW;
  for (let i = 0; i < 14; i++) {
    const mid = (lo + hi) / 2;
    const rows = wrapWords(ctx, words, lang, size, mid, gap, weight);
    if (rows.length === first.length) hi = mid;
    else lo = mid;
  }
  return wrapWords(ctx, words, lang, size, hi, gap, weight);
}

/** The clipped slot a line rises out of: the edge is hard and invisible.
 * The clip reaches past the line box so descenders and Arabic marks
 * above and below survive; `hide` is how far a line must travel to be
 * wholly outside it. */
export interface Slot {
  lineH: number;
  clip: string;
  hide: number;
}

export function slotOf(lang: Lang, size: number, lineH: number): Slot {
  const top = lang === 'ar' ? 0.34 : 0.16;
  const bottom = lang === 'ar' ? 0.4 : 0.2;
  const t = Math.round(size * top);
  const b = Math.round(size * bottom);
  const side = Math.round(size);
  return { lineH,
    clip: `inset(${-t}px ${-side}px ${-b}px ${-side}px)`,
    hide: lineH + b + Math.round(size * 0.1) };
}

/** A slot holding one line of text, shifted by `dy` px (positive is
 * down) inside the clip. */
export function slotNode(
  key: string, slot: Slot, dy: number, kids: StudioNode[],
  style: Record<string, string | number> = {},
): StudioNode {
  return { key, tag: 'div', style: { height: slot.lineH,
    clipPath: slot.clip, ...style },
  children: [{ key: `${key}i`, tag: 'div', children: kids,
    style: { transform: `translateY(${dy}px)`, height: slot.lineH } }] };
}

const hex = (c: string, i: number): number => parseInt(c.slice(i, i + 2), 16);

/** Colour between two #rrggbb values, k from 0 to 1 (in sRGB). */
export function mixHex(a: string, b: string, k: number): string {
  const ch = (i: number) => Math.round(hex(a, i) + (hex(b, i) - hex(a, i)) * k)
    .toString(16).padStart(2, '0');
  return `#${ch(1)}${ch(3)}${ch(5)}`;
}

/** WCAG contrast ratio of two #rrggbb colours. */
export function ratioOf(a: string, b: string): number {
  const lin = (v: number) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const lum = (c: string) => 0.2126 * lin(hex(c, 1))
    + 0.7152 * lin(hex(c, 3)) + 0.0722 * lin(hex(c, 5));
  const [x, y] = [lum(a), lum(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
