import { defineComponent } from '../component';
import { ease, progress } from '../easing';
import type { Ctx, StudioNode } from '../node';
import { p, type TextValue } from '../props';
import {
  INK_SLACK, fitPx, pickFont, safeHeight, safeWidth, textStyle, wordsOf,
} from '../textkit';

interface Props {
  mark: TextValue[];
  action: TextValue[];
  address: TextValue;
  terms: TextValue[];
  ground: string;
  groundOpacity: number;
  color: string;
  accent: string;
  accentText: string;
}

/** Frames until the last element is at rest (end-cards.md: 24). */
export const SETTLE_FRAMES = 24;

/** end-cards.md arithmetic: settle + longer reading time + 0.5 s. */
export function readingFrames(en: number, ar: number, fps: number): number {
  const rEn = 0.3 + 0.25 * en;
  const rAr = 0.3 + 0.3 * ar;
  const both = en > 0 && ar > 0;
  return Math.ceil((Math.max(rEn, rAr) + (both ? 0.5 : 0)) * fps)
    + SETTLE_FRAMES;
}

const LINK = /^(www\.|https?:|\S+@)|\.\w{2,}$/;
const isLink = (t: string): boolean => LINK.test(t);

/** Reading time of the card in frames for its words. */
export function neededFrames(pr: Props, fps: number): number {
  const all = [...pr.action, pr.address, ...pr.terms];
  const words = (lang: string) => all.filter((t) => t.lang === lang)
    .reduce((n, t) => n + (isLink(t.text) && !t.text.includes(' ') ? 1
      : wordsOf(t.text).length), 0);
  return readingFrames(words('en'), words('ar'), fps);
}

function arrive(ctx: Ctx, start: number): { opacity: number; y: number } {
  const e = ease('expoOut', progress(ctx.frame, start, 12));
  return { opacity: Math.min(1, e * 2), y: (1 - e) * 24 };
}

function block(
  ctx: Ctx, key: string, tvs: TextValue[], px: number, start: number,
  color: string, weight = 700, gap = LANG_GAP,
): StudioNode {
  const a = arrive(ctx, start);
  const kids = tvs.map((tv, i) => {
    const size = fitPx(ctx, tv, px, safeWidth(ctx), weight);
    return { key: `${key}${i}`, tag: 'div', ink: true, text: tv.text,
      lang: tv.lang, dir: tv.lang === 'ar' ? 'rtl' : 'ltr',
      style: { ...textStyle(ctx, tv.lang, size, { color, weight }),
        marginTop: i > 0 ? size * gap : 0 } } as StudioNode;
  });
  return { key, tag: 'div', children: kids,
    style: { textAlign: 'center', opacity: a.opacity,
      transform: `translateY(${a.y}px)`, display: 'flex',
      flexDirection: 'column', alignItems: 'center' } };
}

const LH = { en: 1.08, ar: 1.3 };
/** Space between the English and Arabic lines of one block, in em of
 * the Latin size: the Arabic words' boxes are taller than their line. */
export const LANG_GAP = 0.24;
/** The small terms line needs less: its boxes overlap far less. */
const TERMS_GAP = 0.1;
const GAP = 0.03;
const PAD = 0.08;

/** Height of a stack of lines at a Latin size, with script scales. */
function stackHeight(
  tvs: TextValue[], px: number, scale: (l: 'en' | 'ar') => number,
  gap = LANG_GAP,
): number {
  const lines = tvs.reduce((h, t) => h + t.text.split('\n').length * px
    * scale(t.lang) * LH[t.lang], 0);
  return lines + Math.max(0, tvs.length - 1) * px * LANG_GAP;
}

/** Sizes of mark and action: the rule's sizes, shrunk together (never
 * past the bands) until the whole column fits the safe height. */
export function planSizes(
  pr: Props, u: number, safeH: number, scale: (l: 'en' | 'ar') => number,
): { mark: number; action: number; fits: boolean } {
  const bi = pr.action.length > 1;
  const base = { mark: 200 * u, action: (bi ? 96 : 112) * u };
  const fixed = 120 * u + stackHeight(pr.terms, 44 * u, scale, TERMS_GAP)
    + safeH * (GAP * 3 + PAD);
  for (let k = 1; k >= 0.44; k -= 0.05) {
    const mark = base.mark * k;
    const action = Math.max(base.action * k, 87 * u);
    const h = fixed + stackHeight(pr.mark, mark, scale)
      + stackHeight(pr.action, action, scale);
    if (h * INK_SLACK <= safeH) return { mark, action, fits: true };
  }
  return { mark: base.mark * 0.44, action: 87 * u, fits: false };
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const u = ctx.canvas.height / 1920;
  const sc = (l: 'en' | 'ar') => pickFont(ctx.fonts, l, 700).scale;
  const sizes = planSizes(pr, u, safeHeight(ctx), sc);
  const pillW = Math.min(safeWidth(ctx), 760 * (ctx.canvas.width / 1080));
  const pill: StudioNode = { key: 'pill', tag: 'div', children: [
    block(ctx, 'addr', [pr.address], 56 * u, 8, pr.accentText).children
      ?.[0] as StudioNode],
  style: { width: pillW, height: 120 * u, background: pr.accent,
    borderRadius: 60 * u, display: 'flex', alignItems: 'center',
    justifyContent: 'center', opacity: arrive(ctx, 8).opacity } };
  const col: StudioNode = { key: 'col', tag: 'div', children: [
    block(ctx, 'mark', pr.mark, sizes.mark, 0, pr.color),
    block(ctx, 'act', pr.action, sizes.action, 4, pr.color),
    pill,
    block(ctx, 'terms', pr.terms, 44 * u, 12, pr.color, 400,
      TERMS_GAP),
  ], style: { position: 'absolute', left: ctx.safe.left,
    width: safeWidth(ctx), top: ctx.safe.top,
    height: safeHeight(ctx), boxSizing: 'border-box',
    padding: `${safeHeight(ctx) * 0.04}px 0`,
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    justifyContent: 'space-between' } };
  const ground: StudioNode = { key: 'ground', tag: 'div',
    style: { position: 'absolute', left: 0, top: 0, width: ctx.canvas.width,
      height: ctx.canvas.height, background: pr.ground,
      opacity: pr.groundOpacity } };
  return [{ key: 'card', tag: 'div', children: [ground, col],
    style: { position: 'absolute', left: 0, top: 0 } }];
}

const textLists = (name: string, what: string) =>
  p.texts(name, `${what}; one entry, or two for English and Arabic.`,
    { max: 2 });

export const endCard = defineComponent<Props>({
  meta: {
    id: 'end-card',
    family: 'brand',
    purpose: 'The last card: brand mark, one action line, an address '
      + 'in a pill, then terms; laid out by rule and at rest in 24 '
      + 'frames, with the ground there at frame 0.',
    notFor: 'Two actions on one card (make two files); terms below 44 '
      + 'px; a clip shorter than its reading time (refused with the '
      + 'arithmetic).',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 149,
      props: {
        mark: [{ text: 'Northlight', lang: 'en' }],
        action: [{ text: 'Book your visit', lang: 'en' }],
        address: { text: 'northlight.example', lang: 'en' },
        terms: [{ text: 'Terms apply.', lang: 'en' }],
      },
    },
  },
  props: [
    textLists('mark', 'The wordmark as text'),
    textLists('action', 'The action: a verb and its object'),
    p.text('address', 'The address or number to act on (one word long '
      + 'for reading time).'),
    textLists('terms', 'Terms and conditions line'),
    p.color('ground', 'Background colour.', { def: '#101418' }),
    p.num('groundOpacity', 'Opacity of the ground; under 1 lets the '
      + 'picture show through.', { def: 1, min: 0.5, max: 1 }),
    p.color('color', 'Text colour.', { def: '#ffffff' }),
    p.color('accent', 'Pill colour.', { def: '#e0a526' }),
    p.color('accentText', 'Text colour on the pill.', { def: '#101418' }),
  ],
  render,
  check: (pr, env) => {
    const out: string[] = [];
    const u = env.canvas.height / 1920;
    const safeH = env.canvas.height - env.safe.top - env.safe.bottom;
    if (!planSizes(pr, u, safeH, () => 1.2).fits) {
      out.push('property "terms": the lines do not fit the safe zone '
        + 'height at the smallest sizes of the rule; use fewer lines');
    }
    const need = neededFrames(pr, env.fps);
    if (need <= env.clipFrames) return out;
    return [...out, 'properties "action", "address" and "terms": the '
      + `card needs ${need} frames `
      + 'to be read (24 to settle plus the reading time of its words), '
      + `but the clip has ${env.clipFrames}; use fewer words, or lengthen `
      + 'the clip'];
  },
});
