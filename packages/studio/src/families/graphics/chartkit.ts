// Shared by the chart kinds: data parsing, number format, colours,
// the panel the chart sits on and the timing of each mark.
import { ease, progress } from '../../easing';
import type { Ctx, StudioNode } from '../../node';
import type { TextValue } from '../../props';
import {
  cssFamily, pickFont, safeHeight, safeWidth, textStyle,
} from '../../textkit';

export interface Data {
  values: number[];
  labels: TextValue[];
}

/** "42, 58,75" to numbers; throws a sentence for anything else. */
export function parseValues(s: string): number[] {
  const parts = s.split(',').map((x) => x.trim());
  const out = parts.map(Number);
  if (parts.some((x) => x === '') || out.some((v) => !Number.isFinite(v))) {
    throw new Error('values must be numbers separated by commas');
  }
  return out;
}

const EASTERN = '٠١٢٣٤٥٦٧٨٩';

export function digitsOf(text: string, set: 'western' | 'eastern'): string {
  if (set === 'western') return text;
  return text.replace(/[0-9]/g, (d) => EASTERN[Number(d)] as string)
    .replace('.', '٫').replace(',', '٬');
}

/** A figure with its unit, in the numerals and script of the sheet. */
export function figure(
  v: number, decimals: number, unit: string, set: 'western' | 'eastern',
): TextValue {
  const u = set === 'eastern' ? unit.replace('%', '٪') : unit;
  return { text: fmt(v, decimals, set) + u,
    lang: set === 'eastern' ? 'ar' : 'en' };
}

export function fmt(v: number, decimals: number, set: 'western' | 'eastern')
  : string {
  const [whole = '0', frac] = v.toFixed(decimals).split('.');
  const g = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return digitsOf(frac ? `${g}.${frac}` : g, set);
}

const rgb = (h: string): number[] =>
  [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/** hex a moved t of the way to hex b. */
export function mix(a: string, b: string, t: number): string {
  const [x, y] = [rgb(a), rgb(b)];
  return `#${[0, 1, 2].map((i) => Math.round((x[i] as number)
    + ((y[i] as number) - (x[i] as number)) * t).toString(16)
    .padStart(2, '0')).join('')}`;
}

export interface Timing {
  stagger: number;
  grow: number;
  labelFrames: number;
}

/** Frame a mark's growth starts, and the frame its label is in. */
export const startOf = (t: Timing, i: number): number => i * t.stagger;
export const endOf = (t: Timing, n: number): number =>
  (n - 1) * t.stagger + t.grow + t.labelFrames;

/** Growth 0..1 of mark i at a frame: standard curve, no overshoot. */
export function growth(t: Timing, i: number, frame: number): number {
  return ease('standard', progress(frame, startOf(t, i), t.grow));
}

/** Opacity 0..1 of mark i's label: in for labelFrames after it grows. */
export function labelIn(t: Timing, i: number, frame: number): number {
  return progress(frame, startOf(t, i) + t.grow, t.labelFrames);
}

export interface Look {
  panel: string;
  bar: string;
  accent: string;
  text: string;
  digits: 'western' | 'eastern';
}

/** The panel node: solid, rounded, in the safe zone, rising in. */
export function panelNode(
  ctx: Ctx, top: number, height: number, look: Look,
  children: StudioNode[], enter: number, exit: number,
): StudioNode {
  const left = ctx.safe.left;
  return { key: 'panel', tag: 'div', children,
    style: { position: 'absolute', left, top, width: safeWidth(ctx),
      height, background: look.panel, borderRadius: 28,
      opacity: Math.min(enter, exit),
      transform: `translateY(${(1 - enter) * 24}px)` } };
}

/** Top of a panel of `height` centred at y (0..1) of the safe zone. */
export function panelTop(ctx: Ctx, y: number, height: number): number {
  const room = safeHeight(ctx);
  const h = Math.min(height, room);
  return ctx.safe.top + Math.min(room - h, Math.max(0, room * y - h / 2));
}

export function enterOf(ctx: Ctx): number {
  return ease('expoOut', progress(ctx.frame, 0, 9));
}

/** A line of text placed in a box of the panel. */
export function textAt(
  ctx: Ctx, key: string, tv: TextValue, o: { x: number; y: number;
    w: number; px: number; weight: number; color: string;
    align: 'left' | 'right' | 'center'; opacity?: number },
): StudioNode {
  const st = textStyle(ctx, tv.lang, o.px, { weight: o.weight,
    color: o.color });
  return { key, tag: 'div', ink: true, text: tv.text, lang: tv.lang,
    dir: tv.lang === 'ar' ? 'rtl' : 'ltr',
    style: { ...st, position: 'absolute', left: o.x, top: o.y, width: o.w,
      textAlign: o.align, opacity: o.opacity ?? 1,
      fontFamily: cssFamily(pickFont(ctx.fonts, tv.lang, o.weight)) } };
}
