// T2 word-cascade: the words of a phrase arrive in overlapping order,
// each starting before the last has settled, so the line reads as one
// gesture. Arabic runs right to left and rises from the reading start.
import { defineComponent } from '../../component';
import { progress, stagger, type StaggerFrom } from '../../core';
import type { Ctx, StudioNode } from '../../node';
import { p, type TextValue } from '../../props';
import { PANEL_PROPS, bandOf, panelFor } from '../../scrim';
import {
  clampY, clampYEnv, exitFade, fitPx, safeBox, safeWidth, textStyle,
  wordsOf,
} from '../../textkit';
import { CURVE_NAMES, curve, unit, widthOf, balancedWrap, type CurveName }
  from './kit';

interface Props {
  text: TextValue;
  size: number;
  y: number;
  align: 'start' | 'centre';
  color: string;
  each: number;
  duration: number;
  rise: number;
  from: 'first' | 'last' | 'centre' | 'edges' | 'random';
  seed: number;
  curve: CurveName;
  exitFrames: number;
  panel: 'none' | 'solid';
  panelColor: string;
}

const lh = (lang: string): number => (lang === 'ar' ? 1.3 : 1.08);

/** Start frame of every word, in reading order. */
export function startsOf(pr: Props, count: number): number[] {
  const from = pr.from as StaggerFrom;
  return stagger({ count, each: pr.each, from, seed: pr.seed }).starts;
}

function wordNode(
  pr: Props, ctx: Ctx, key: string, text: string, start: number,
): StudioNode {
  const t = progress(ctx.frame, start, pr.duration);
  // The fade is shorter than the move: the word is solid before it lands.
  const fade = unit(progress(ctx.frame, start, 6));
  const gone = (1 - curve(pr.curve, t)) * pr.rise;
  const ar = pr.text.lang === 'ar';
  return { key, tag: 'span', text, lang: pr.text.lang, style: {
    display: 'inline-block', whiteSpace: 'pre', opacity: fade,
    transform: ar ? `translate(${gone}px, 0px)` : `translate(0px, ${gone}px)`,
  } };
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const lang = pr.text.lang;
  const size = fitPx(ctx, pr.text, pr.size, safeWidth(ctx));
  const gap = size * 0.26;
  const rows = balancedWrap(ctx, wordsOf(pr.text.text.replace(/\n/g, ' ')),
    lang, size, safeWidth(ctx), gap);
  const all = rows.flat();
  const starts = startsOf(pr, all.length);
  let n = 0;
  const lines = rows.map((row, li) => ({ key: `r${li}`, tag: 'div',
    style: { display: 'flex', columnGap: gap, flexWrap: 'nowrap',
      justifyContent: pr.align === 'centre' ? 'center' : 'flex-start' },
    children: row.map((w, wi) => wordNode(pr, ctx, `w${li}_${wi}`, w,
      starts[n++] ?? 0)) } as StudioNode));
  const h = rows.length * size * lh(lang);
  const y = clampY(ctx, pr.y, h);
  const wide = Math.max(...rows.map((r) => widthOf(ctx, r.join(' '), lang,
    size)));
  const fadeOut = exitFade(ctx, pr.exitFrames);
  const box: StudioNode = { key: 'box', tag: 'div', ink: true,
    children: lines, lang, dir: lang === 'ar' ? 'rtl' : 'ltr',
    style: { ...safeBox(ctx, y, { opacity: fadeOut }),
      ...textStyle(ctx, lang, size, { color: pr.color }) } };
  return [...panelFor(ctx, pr, { y, w: wide, h, size, lang,
    align: pr.align }, fadeOut), box];
}

export const wordCascade = defineComponent<Props>({
  meta: {
    id: 'word-cascade',
    family: 'type-in-motion',
    purpose: 'A speech-led line or value proposition whose words arrive '
      + 'one after another, each starting before the last has settled, '
      + 'so the line reads as one gesture.',
    notFor: 'More than eight words (group into phrases of two to four '
      + 'and use one clip each); a claim that must be read from frame 0.',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 89,
      props: { text: { text: 'Fresh bread, every morning', lang: 'en' },
        size: 120, y: 0.45 },
    },
  },
  props: [
    p.text('text', 'The words and their language; line breaks are '
      + 'ignored, the block wraps itself inside the safe width.'),
    p.num('size', 'Pixels at the Latin scale; shrunk to fit.',
      { def: 120, min: 50, max: 300 }),
    p.num('y', 'Vertical centre in the safe zone, 0 to 1.',
      { def: 0.5, min: 0, max: 1 }),
    p.oneOf('align', 'Alignment of each row inside the safe width.',
      ['start', 'centre'], 'centre'),
    p.color('color', 'Text colour.', { def: '#ffffff' }),
    p.num('each', 'Frames between neighbouring words; at most 0.6 of '
      + 'the duration so the words overlap.',
    { def: 3, min: 1, max: 8 }),
    p.int('duration', 'Frames each word takes to arrive.',
      { def: 10, min: 6, max: 30 }),
    p.num('rise', 'Pixels a word travels (up for Latin, in from the '
      + 'right for Arabic).', { def: 28, min: 0, max: 120 }),
    p.oneOf('from', 'Which word goes first.',
      ['first', 'last', 'centre', 'edges', 'random'], 'first'),
    p.int('seed', 'Order seed when from is random.',
      { def: 1, min: 1, max: 9999 }),
    p.oneOf('curve', 'Curve of each word.', CURVE_NAMES, 'decelerate'),
    p.int('exitFrames', 'Frames of fade at the clip end; 0 to cut.',
      { def: 0, min: 0, max: 30 }),
    ...PANEL_PROPS,
  ],
  render,
  band: (pr, env) => {
    const n = Math.max(1, Math.ceil(wordsOf(pr.text.text).length / 3));
    const h = n * pr.size * lh(pr.text.lang);
    return bandOf(env, clampYEnv(env, pr.y, h), h, pr.size);
  },
  check: (pr, env) => {
    const out: string[] = [];
    const n = wordsOf(pr.text.text).length;
    if (n > 8) {
      out.push(`property "text": ${n} words; word-cascade takes 8 at `
        + 'most (group into phrases of two to four)');
    }
    if (pr.from !== 'random' && pr.each > pr.duration * 0.6) {
      out.push(`property "each": ${pr.each} frames is over 0.6 of the `
        + `${pr.duration}-frame arrival; the words would not overlap`);
    }
    const need = Math.ceil((n - 1) * pr.each) + pr.duration;
    if (need >= env.clipFrames) {
      out.push(`property "duration": the cascade needs ${need} frames `
        + `but the clip is ${env.clipFrames}; it must be at rest to read`);
    }
    return out;
  },
});
