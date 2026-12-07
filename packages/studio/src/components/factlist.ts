import { defineComponent } from '../component';
import { staggerSpan, staggered, type EaseName } from '../easing';
import type { Ctx, StudioNode } from '../node';
import { p, type TextValue } from '../props';
import { PANEL_PROPS, bandOf, panelFor } from '../scrim';
import {
  exitFade, safeBox, safeWidth, textStyle, widest,
} from '../textkit';

interface Props {
  items: TextValue[];
  size: number;
  y: number;
  gap: number;
  stagger: number;
  duration: number;
  travel: number;
  ease: EaseName;
  marker: 'dot' | 'rule' | 'none';
  markerColor: string;
  align: 'start' | 'centre';
  color: string;
  exitFrames: number;
  panel: 'none' | 'solid';
  panelColor: string;
}

const LH = { en: 1.08, ar: 1.3 };

function marker(
  pr: Props, i: number, size: number, k: number, lang: 'en' | 'ar',
): StudioNode[] {
  if (pr.marker === 'none') return [];
  const rule = pr.marker === 'rule';
  const origin = lang === 'ar' ? 'right' : 'left';
  return [{ key: `m${i}`, tag: 'span', style: { display: 'inline-block',
    flex: 'none', width: rule ? size * 0.9 : size * 0.3,
    height: rule ? size * 0.07 : size * 0.3, borderRadius: rule ? 0 : '50%',
    background: pr.markerColor, margin: `0 ${size * 0.35}px`,
    transformOrigin: `${origin} 50%`, transform: `scaleX(${k})` } }];
}

function row(pr: Props, ctx: Ctx, i: number, size: number): StudioNode {
  const tv = pr.items[i] as TextValue;
  const k = staggered(ctx.frame, i, pr.stagger, pr.duration, pr.ease);
  const rtl = tv.lang === 'ar';
  const shift = rtl ? `${(1 - k) * pr.travel}px, 0px`
    : `0px, ${(1 - k) * pr.travel}px`;
  const text: StudioNode = { key: `t${i}`, tag: 'span', ink: true,
    text: tv.text, lang: tv.lang, dir: rtl ? 'rtl' : 'ltr',
    style: { whiteSpace: 'pre', opacity: Math.min(1, k * 2),
      transform: `translate(${shift})`,
      ...textStyle(ctx, tv.lang, size, { color: pr.color }) } };
  return { key: `r${i}`, tag: 'div', dir: rtl ? 'rtl' : 'ltr',
    children: [...marker(pr, i, size, k, tv.lang), text],
    style: { display: 'flex', alignItems: 'center',
      direction: rtl ? 'rtl' : 'ltr',
      justifyContent: pr.align === 'centre' ? 'center' : 'flex-start' } };
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const widths = pr.items.map((t) => widest(ctx, t, pr.size));
  const room = safeWidth(ctx) - pr.size * 1.6;
  const size = pr.size * Math.min(1, room / Math.max(...widths));
  const rows = pr.items.map((_, i) => row(pr, ctx, i, size));
  const h = pr.items.reduce((n, t) => n + size * LH[t.lang], 0)
    + size * pr.gap * (pr.items.length - 1);
  const w = Math.max(...widths) * (size / pr.size)
    + (pr.marker === 'none' ? 0 : size * 1.6);
  const fade = exitFade(ctx, pr.exitFrames);
  const lang = pr.items[0]?.lang ?? 'en';
  return [...panelFor(ctx, pr, { y: pr.y, w, h, size, lang,
    align: pr.align }, fade),
  { key: 'list', tag: 'div', children: rows, lang,
    style: { ...safeBox(ctx, pr.y, { display: 'flex',
      flexDirection: 'column', gap: size * pr.gap, opacity: fade,
      alignItems: pr.align === 'centre' ? 'center' : 'stretch' }) } }];
}

export const factList = defineComponent<Props>({
  meta: {
    id: 'fact-list',
    family: 'type-in-motion',
    purpose: 'A short stack of facts, one per line, each arriving after '
      + 'the one before with a dot or a rule at its reading start: the '
      + 'three facts of a listing, the three benefits of an offer.',
    notFor: 'More than five items or long sentences (a fact is two to '
      + 'four words); a paragraph; a price (use counter).',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 89,
      props: { items: [{ text: '5 bedrooms', lang: 'en' },
        { text: 'Private pool', lang: 'en' },
        { text: 'Ready to move in', lang: 'en' }], size: 84, y: 0.55 },
    },
  },
  props: [
    p.texts('items', 'The facts, top to bottom, one language each '
      + '(1 to 5).'),
    p.num('size', 'Pixels at the Latin scale; shrunk to fit the safe '
      + 'width.', { def: 84, min: 44, max: 200 }),
    p.num('y', 'Vertical centre of the stack in the safe zone, 0 to 1.',
      { def: 0.55, min: 0, max: 1 }),
    p.num('gap', 'Space between facts, in em.',
      { def: 0.55, min: 0.1, max: 2 }),
    p.int('stagger', 'Frames between one fact and the next.',
      { def: 8, min: 1, max: 30 }),
    p.int('duration', 'Frames each fact takes to arrive.',
      { def: 14, min: 1, max: 60 }),
    p.num('travel', 'Distance in pixels a fact travels while arriving.',
      { def: 32, min: 0, max: 200 }),
    p.ease('ease', 'Curve of the arrival.', 'expoOut'),
    p.oneOf('marker', 'Mark at each fact: a dot, a short rule, or none.',
      ['dot', 'rule', 'none'], 'rule'),
    p.color('markerColor', 'Colour of the marks.', { def: '#e0a526' }),
    p.oneOf('align', 'start puts the stack at its reading start.',
      ['start', 'centre'], 'start'),
    p.color('color', 'Text colour.', { def: '#ffffff' }),
    p.int('exitFrames', 'Frames of fade at the clip end.',
      { def: 0, min: 0, max: 60 }),
    ...PANEL_PROPS,
  ],
  render,
  band: (pr, env) => bandOf(env, pr.y, pr.items.length * pr.size
    * (1.3 + pr.gap), pr.size),
  check: (pr, env) => {
    const out: string[] = [];
    if (pr.items.length > 5) {
      out.push('property "items": a fact list holds 5 facts at most; '
        + 'make two lists');
    }
    const span = staggerSpan(pr.items.length, pr.stagger, pr.duration);
    if (span >= env.clipFrames) {
      out.push(`property "stagger": the last fact is at rest at frame `
        + `${span}, but the clip is ${env.clipFrames} frames`);
    }
    pr.items.forEach((t, i) => {
      if (t.text.split(/\s+/).length > 6) {
        out.push(`property "items": fact ${i} is over 6 words; a fact is `
          + 'a short phrase');
      }
    });
    return out;
  },
});
