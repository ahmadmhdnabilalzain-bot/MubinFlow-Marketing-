// Shared text rules: fonts per language, direction, splitting, fit.
// Arabic is never spaced or split inside a word (arabic-titles.md).
import type { Ctx, FontRef, StudioNode, StyleValue } from './node';
import type { Lang, TextValue } from './props';

export const dirOf = (lang: Lang): 'ltr' | 'rtl' =>
  lang === 'ar' ? 'rtl' : 'ltr';

/** The font entry of a language nearest to a weight. */
export function pickFont(
  fonts: readonly FontRef[], lang: Lang, weight: number,
): FontRef {
  const own = fonts.filter((f) => f.lang === lang);
  const best = [...own].sort((a, b) =>
    Math.abs(a.weight - weight) - Math.abs(b.weight - weight))[0];
  if (!best) throw new Error(`no font for language "${lang}"`);
  return best;
}

export const cssFamily = (f: FontRef): string => `"studio-${f.id}", sans-serif`;

/** Pixel size after the measured script scale (Arabic against Latin). */
export function scaled(ctx: Ctx, lang: Lang, px: number, weight = 700): number {
  return px * pickFont(ctx.fonts, lang, weight).scale;
}

export interface TextStyleOpts {
  weight?: number;
  color?: string;
  lineHeight?: number;
  tracking?: number;
}

/** Style for a run of text. Arabic gets no tracking and no italics. */
export function textStyle(
  ctx: Ctx, lang: Lang, px: number, o: TextStyleOpts = {},
): Record<string, StyleValue> {
  const weight = o.weight ?? 700;
  const font = pickFont(ctx.fonts, lang, weight);
  const lh = o.lineHeight ?? (lang === 'ar' ? 1.3 : 1.08);
  return {
    fontFamily: cssFamily(font),
    fontWeight: font.weight,
    fontSize: px * font.scale,
    lineHeight: lh,
    color: o.color ?? '#ffffff',
    direction: dirOf(lang),
    letterSpacing: lang === 'ar' ? 0 : `${o.tracking ?? 0}em`,
    fontStyle: 'normal',
    whiteSpace: 'pre',
    unicodeBidi: 'isolate',
  };
}

export const linesOf = (t: string): string[] => t.split('\n');

export const wordsOf = (line: string): string[] =>
  line.split(/\s+/).filter((w) => w.length > 0);

/** Grapheme clusters of Latin text. Refuses to be used on Arabic. */
export function lettersOf(word: string, lang: Lang): string[] {
  if (lang === 'ar') {
    throw new Error('Arabic is never split into letters: joins would break');
  }
  const seg = new Intl.Segmenter('en', { granularity: 'grapheme' });
  return [...seg.segment(word)].map((s) => s.segment);
}

/** Width of the widest line at px, by the page's own measuring. */
export function widest(
  ctx: Ctx, tv: TextValue, px: number, weight = 700,
): number {
  const font = pickFont(ctx.fonts, tv.lang, weight);
  const size = px * font.scale;
  return Math.max(...linesOf(tv.text).map((l) =>
    ctx.measure(l, cssFamily(font), font.weight, size)));
}

/** Largest size at or under `px` whose widest line fits `maxWidth`. */
export function fitPx(
  ctx: Ctx, tv: TextValue, px: number, maxWidth: number, weight = 700,
): number {
  const w = widest(ctx, tv, px, weight);
  return w <= maxWidth ? px : (px * maxWidth) / w;
}

export const safeWidth = (ctx: Ctx): number =>
  ctx.canvas.width - ctx.safe.left - ctx.safe.right;

export const safeHeight = (ctx: Ctx): number =>
  ctx.canvas.height - ctx.safe.top - ctx.safe.bottom;

/** Absolute box inside the safe zone, vertically centred at y (0..1). */
export function safeBox(
  ctx: Ctx, y: number, extra: Record<string, StyleValue> = {},
): Record<string, StyleValue> {
  return {
    position: 'absolute',
    left: ctx.safe.left,
    width: safeWidth(ctx),
    top: ctx.safe.top + safeHeight(ctx) * y,
    transform: 'translateY(-50%)',
    ...extra,
  };
}

export const textAlign = (
  lang: Lang, align: 'start' | 'centre',
): string => (align === 'centre' ? 'center' : lang === 'ar' ? 'right' : 'left');

export function textNode(
  key: string, tv: TextValue, style: Record<string, StyleValue>,
  text: string = tv.text,
): StudioNode {
  return { key, tag: 'span', text, lang: tv.lang, dir: dirOf(tv.lang), style };
}

/** Eased fade-out multiplier over the last `frames` of a clip. */
export function exitFade(ctx: Ctx, frames: number): number {
  if (frames <= 0) return 1;
  const left = ctx.length - 1 - ctx.frame;
  return Math.min(1, Math.max(0, left / frames));
}

/** Slack the font's own box has beyond its line height, as a share. */
export const INK_SLACK = 1.18;

/** y (0..1) moved, if need be, so a block of height h stays inside the
 * safe zone; the font box is taller than the line, hence INK_SLACK. */
export function clampY(ctx: Ctx, y: number, h: number): number {
  const room = safeHeight(ctx);
  const half = (h * INK_SLACK) / 2 / room;
  return Math.min(1 - half, Math.max(half, y));
}

/** clampY for code that has the composition's geometry and no Ctx. */
export function clampYEnv(
  env: { canvas: { height: number }; safe: { top: number; bottom: number } },
  y: number, h: number,
): number {
  const room = env.canvas.height - env.safe.top - env.safe.bottom;
  const half = (h * INK_SLACK) / 2 / room;
  return Math.min(1 - half, Math.max(half, y));
}
