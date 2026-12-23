import { defineComponent } from '../component';
import { ease, type EaseName, lerp, progress } from '../easing';
import type { Ctx, StudioNode } from '../node';
import { p, type TextValue } from '../props';
import { PANEL_PROPS, bandOf, panelFor } from '../scrim';
import {
  cssFamily, exitFade, pickFont, safeBox, safeWidth, textStyle,
} from '../textkit';

interface Props {
  from: number;
  to: number;
  decimals: number;
  size: number;
  y: number;
  delay: number;
  duration: number;
  ease: EaseName;
  digits: 'western' | 'eastern';
  prefix?: TextValue;
  suffix?: TextValue;
  color: string;
  exitFrames: number;
  panel: 'none' | 'solid';
  panelColor: string;
}

const EASTERN = '٠١٢٣٤٥٦٧٨٩';

/** The value as text: fixed decimals, a thousands comma. */
export function formatNumber(v: number, decimals: number): string {
  const [whole = '0', frac] = v.toFixed(decimals).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return frac ? `${grouped}.${frac}` : grouped;
}

function glyph(ch: string, digits: Props['digits']): string {
  if (digits === 'western') return ch;
  if (ch === ',') return '٬';
  if (ch === '.') return '٫';
  return EASTERN[Number(ch)] ?? ch;
}

function value(pr: Props, ctx: Ctx): number {
  // The value changes on whole frames only: a numeral is never an
  // average of two values, whatever the shutter samples.
  const e = ease(pr.ease, progress(Math.round(ctx.frame), pr.delay,
    pr.duration));
  const v = lerp(pr.from, pr.to, e);
  const f = 10 ** pr.decimals;
  return Math.round(v * f) / f;
}

/** The longer of the two ends: every value of the count fits in it. */
function widestText(pr: Props): string {
  const a = formatNumber(pr.from, pr.decimals);
  const b = formatNumber(pr.to, pr.decimals);
  return a.length > b.length ? a : b;
}

// Every slot has the width of a digit, so the number never shifts.
function slots(pr: Props, ctx: Ctx, lang: 'en' | 'ar'): StudioNode[] {
  const final = widestText(pr);
  const now = formatNumber(value(pr, ctx), pr.decimals)
    .padStart(final.length, ' ');
  return [...final].map((slot, i) => {
    const ch = now[i] ?? ' ';
    const mark = slot === ',' || slot === '.';
    return { key: `d${i}`, tag: 'span',
      text: ch === ' ' ? ' ' : glyph(ch, pr.digits),
      lang,
      style: { display: 'inline-block', textAlign: 'center',
        // A count down gives its emptied places up, to stay centred.
        width: ch === ' ' && pr.from > pr.to ? 0 : mark ? '0.3em' : '0.62em',
        whiteSpace: 'pre',
        opacity: ch === ' ' ? 0 : 1 } } as StudioNode;
  });
}

function side(tv: TextValue | undefined, key: string): StudioNode[] {
  return tv ? [{ key, tag: 'span', text: tv.text, lang: tv.lang,
    dir: tv.lang === 'ar' ? 'rtl' : 'ltr',
    style: { display: 'inline-block', whiteSpace: 'pre',
      margin: '0 0.15em', fontSize: '0.5em' } }] : [];
}

/** Size that keeps digits and suffix inside the safe width. */
function fitSize(
  pr: Props, ctx: Ctx, lang: 'en' | 'ar',
): { size: number; width: number } {
  const final = widestText(pr);
  const em = [...final].reduce((n, c) => n + (/[,.]/.test(c) ? 0.3 : 0.62),
    0);
  const extra = [pr.prefix, pr.suffix].reduce((n, t) => n + (t
    ? ctx.measure(t.text, cssFamily(pickFont(ctx.fonts, t.lang, 700)), 700,
      pr.size * 0.5) + pr.size * 0.3 : 0), 0);
  const width = em * pr.size * pickFont(ctx.fonts, lang, 700).scale + extra;
  const k = width <= safeWidth(ctx) ? 1 : safeWidth(ctx) / width;
  return { size: pr.size * k, width: width * k };
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const lang = pr.digits === 'eastern' ? 'ar' : 'en';
  const { size, width } = fitSize(pr, ctx, lang);
  const number: StudioNode = { key: 'num', tag: 'span', dir: 'ltr',
    children: slots(pr, ctx, lang),
    style: { display: 'inline-block', direction: 'ltr',
      unicodeBidi: 'isolate', fontVariantNumeric: 'tabular-nums' } };
  const fade = exitFade(ctx, pr.exitFrames);
  const h = size * Number(textStyle(ctx, lang, size).lineHeight);
  return [...panelFor(ctx, pr, { y: pr.y, w: width, h, size, lang }, fade),
    { key: 'row', tag: 'div', ink: true, lang,
    dir: 'ltr', children: [...side(pr.prefix, 'pre'), number,
      ...side(pr.suffix, 'suf')],
    style: { ...safeBox(ctx, pr.y, { textAlign: 'center',
      opacity: exitFade(ctx, pr.exitFrames) }),
    ...textStyle(ctx, lang, size, { color: pr.color }),
    direction: 'ltr' } }];
}

export const counter = defineComponent<Props>({
  meta: {
    id: 'counter',
    family: 'type-in-motion',
    purpose: 'A figure that counts from one value to another in digits '
      + 'of fixed width, so nothing shifts while it runs.',
    notFor: 'A claim that is not true at the end value; a chart (a '
      + 'counter shows one number); a count longer than the reading '
      + 'time of the line it sits in.',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 74,
      props: { from: 0, to: 2400, size: 200, y: 0.5, delay: 6,
        duration: 36, suffix: { text: 'orders', lang: 'en' } },
    },
  },
  props: [
    p.num('from', 'Start value.', { def: 0, min: -1e9, max: 1e9 }),
    p.num('to', 'End value; it is at rest from the end of the count.',
      { min: -1e9, max: 1e9 }),
    p.int('decimals', 'Digits after the point.',
      { def: 0, min: 0, max: 4 }),
    p.num('size', 'Pixels at the Latin scale.',
      { def: 200, min: 40, max: 500 }),
    p.num('y', 'Vertical centre in the safe zone, 0 to 1.',
      { def: 0.5, min: 0, max: 1 }),
    p.int('delay', 'Frames before the count starts.',
      { def: 0, min: 0, max: 300 }),
    p.int('duration', 'Frames the count takes.',
      { def: 36, min: 1, max: 300 }),
    p.ease('ease', 'Curve of the count.', 'expoOut'),
    p.oneOf('digits', 'Western 0 to 9 (the default for prices and '
      + 'phone numbers) or Eastern Arabic-Indic.',
    ['western', 'eastern'], 'western'),
    p.text('prefix', 'Small text before the number (a currency).',
      { optional: true }),
    p.text('suffix', 'Small text after the number (a unit).',
      { optional: true }),
    p.color('color', 'Text colour.', { def: '#ffffff' }),
    p.int('exitFrames', 'Frames of fade at the clip end.',
      { def: 0, min: 0, max: 60 }),
    ...PANEL_PROPS,
  ],
  render,
  band: (pr, env) => bandOf(env, pr.y, pr.size * 1.2, pr.size),
  check: (pr, env) => (pr.delay + pr.duration >= env.clipFrames
    ? [`property "duration": the count ends at frame `
      + `${pr.delay + pr.duration}, but the clip is ${env.clipFrames}; `
      + 'the number must be at rest before it is read'] : []),
});
