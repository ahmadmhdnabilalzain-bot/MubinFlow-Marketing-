import { defineComponent } from '../component';
import { ease, progress } from '../easing';
import type { Ctx, StudioNode } from '../node';
import { p, type TextValue } from '../props';
import {
  fitPx, safeHeight, safeWidth, textStyle, wordsOf,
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

const isLink = (t: string): boolean => /^(www\.|https?:|\S+@)|\.\w{2,}$/.test(t);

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
  color: string, weight = 700,
): StudioNode {
  const a = arrive(ctx, start);
  const kids = tvs.map((tv, i) => {
    const size = fitPx(ctx, tv, px, safeWidth(ctx), weight);
    return { key: `${key}${i}`, tag: 'div', ink: true, text: tv.text,
      lang: tv.lang, dir: tv.lang === 'ar' ? 'rtl' : 'ltr',
      style: textStyle(ctx, tv.lang, size, { color, weight }) } as StudioNode;
  });
  return { key, tag: 'div', children: kids,
    style: { textAlign: 'center', opacity: a.opacity,
      transform: `translateY(${a.y}px)`, display: 'flex',
      flexDirection: 'column', alignItems: 'center' } };
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const u = ctx.canvas.height / 1920;
  const bi = pr.action.length > 1;
  const pillW = Math.min(safeWidth(ctx), 760 * (ctx.canvas.width / 1080));
  const pill: StudioNode = { key: 'pill', tag: 'div', children: [
    block(ctx, 'addr', [pr.address], 56 * u, 8, pr.accentText).children
      ?.[0] as StudioNode],
  style: { width: pillW, height: 120 * u, background: pr.accent,
    borderRadius: 60 * u, display: 'flex', alignItems: 'center',
    justifyContent: 'center', opacity: arrive(ctx, 8).opacity } };
  const col: StudioNode = { key: 'col', tag: 'div', children: [
    block(ctx, 'mark', pr.mark, 200 * u, 0, pr.color),
    block(ctx, 'act', pr.action, (bi ? 96 : 112) * u, 4, pr.color),
    pill,
    block(ctx, 'terms', pr.terms, 44 * u, 12, pr.color, 400),
  ], style: { position: 'absolute', left: ctx.safe.left,
    width: safeWidth(ctx), top: ctx.safe.top, height: safeHeight(ctx),
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    justifyContent: 'space-evenly' } };
  const ground: StudioNode = { key: 'ground', tag: 'div',
    style: { position: 'absolute', left: 0, top: 0, width: ctx.canvas.width,
      height: ctx.canvas.height, background: pr.ground,
      opacity: pr.groundOpacity } };
  return [{ key: 'card', tag: 'div', children: [ground, col],
    style: { position: 'absolute', left: 0, top: 0 } }];
}

const textLists = (name: string, what: string) =>
  p.texts(name, `${what}; one entry, or two for English and Arabic.`);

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
    const need = neededFrames(pr, env.fps);
    if (need <= env.clipFrames) return [];
    return [`property "action": the card needs ${need} frames to be read `
      + `(24 to settle plus the reading time of its words), but the clip `
      + `has ${env.clipFrames}; use fewer words, or lengthen the clip`];
  },
});
