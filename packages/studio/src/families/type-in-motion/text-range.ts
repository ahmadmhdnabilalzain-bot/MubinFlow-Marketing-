// T3 text-range: one generic per-unit animator. A window travels over
// the lines, words or letters of a text and pushes each unit it covers
// away from rest (offset, scale, turn, opacity, blur). The default
// sweeps the window off the end, so every unit settles in order.
import { defineComponent } from '../../component';
import { bezier, progress, seeded } from '../../core';
import type { Ctx, StudioNode } from '../../node';
import { p, type TextValue } from '../../props';
import { PANEL_PROPS, bandOf, panelFor } from '../../scrim';
import {
  clampY, clampYEnv, fitPx, lettersOf, linesOf, safeBox, safeWidth,
  textAlign, textStyle, widest, wordsOf,
} from '../../textkit';
import { amounts, type Shape, type Window } from './range';

interface Props {
  text: TextValue;
  size: number;
  y: number;
  align: 'start' | 'centre';
  color: string;
  unit: 'line' | 'word' | 'letter';
  shape: Shape;
  start: number;
  end: number;
  offsetFrom: number;
  offsetTo: number;
  smoothness: number;
  frames: number;
  fromY: number;
  fromScale: number;
  fromTurn: number;
  fromOpacity: number;
  fromBlur: number;
  random: boolean;
  seed: number;
  panel: 'none' | 'solid';
  panelColor: string;
}

const SWEEP: readonly [number, number, number, number] = [0.2, 0, 0, 1];
const lhOf = (lang: string): number => (lang === 'ar' ? 1.3 : 1.08);

/** Unit texts in reading order, with the line and word each belongs to. */
export function unitsOf(pr: Props): string[][][] {
  return linesOf(pr.text.text).map((line) => {
    if (pr.unit === 'line') return [[line]];
    return wordsOf(line).map((w) => (pr.unit === 'word' ? [w]
      : lettersOf(w, pr.text.lang)));
  });
}

/** The amount of each unit at frame f, in reading order. */
export function amountsAt(pr: Props, count: number, f: number): number[] {
  const t = bezier(SWEEP, progress(f, 0, pr.frames));
  const w: Window = { start: pr.start, end: pr.end, shape: pr.shape,
    smoothness: pr.smoothness,
    offset: pr.offsetFrom + (pr.offsetTo - pr.offsetFrom) * t };
  const list = amounts(w, count);
  if (!pr.random) return list;
  const rnd = seeded(pr.seed);
  const order = list.map((v, i) => ({ v, k: rnd(), i }));
  const keys = [...order].sort((a, b) => a.k - b.k).map((o) => o.i);
  return list.map((_, i) => list[keys.indexOf(i)] ?? 0);
}

function poseOf(pr: Props, a: number): Record<string, string | number> {
  const ar = pr.text.lang === 'ar';
  const dy = pr.fromY * a;
  return {
    opacity: 1 - (1 - pr.fromOpacity) * a,
    transform: `translate(${ar ? dy : 0}px, ${ar ? 0 : dy}px) `
      + `scale(${1 + (pr.fromScale - 1) * a}) rotate(${pr.fromTurn * a}deg)`,
    ...(pr.fromBlur > 0 ? { filter: `blur(${pr.fromBlur * a}px)` } : {}),
  };
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const lang = pr.text.lang;
  const size = fitPx(ctx, pr.text, pr.size, safeWidth(ctx));
  const lines = unitsOf(pr);
  const count = lines.flat().length;
  const am = amountsAt(pr, count, ctx.frame);
  let n = 0;
  const rows = lines.map((words, li) => ({ key: `l${li}`, tag: 'div',
    style: { textAlign: textAlign(lang, pr.align) },
    children: words.flatMap((parts, wi) => [{ key: `w${li}_${wi}`,
      tag: 'span', style: { display: 'inline-block', whiteSpace: 'pre' },
      children: parts.map((t, ci) => ({ key: `u${li}_${wi}_${ci}`,
        tag: 'span', text: t, style: { display: 'inline-block',
          whiteSpace: 'pre', ...poseOf(pr, am[n++] ?? 0) } } as StudioNode)),
    } as StudioNode, ...(wi < words.length - 1 && pr.unit !== 'line'
      ? [{ key: `s${li}_${wi}`, tag: 'span', text: ' ',
        style: { whiteSpace: 'pre' } } as StudioNode] : [])]) } as StudioNode));
  const h = lines.length * size * lhOf(lang);
  const y = clampY(ctx, pr.y, h);
  const box: StudioNode = { key: 'box', tag: 'div', ink: true,
    children: rows, lang, dir: lang === 'ar' ? 'rtl' : 'ltr',
    style: { ...safeBox(ctx, y),
      ...textStyle(ctx, lang, size, { color: pr.color }) } };
  return [...panelFor(ctx, pr, { y, w: widest(ctx, pr.text, size), h, size,
    lang, align: pr.align }, 1), box];
}

export const textRange = defineComponent<Props>({
  meta: {
    id: 'text-range',
    family: 'type-in-motion',
    purpose: 'One animator behind many looks: a window travels over the '
      + 'lines, words or letters and pushes each unit it covers away '
      + 'from rest by an offset, scale, turn, opacity or blur. The '
      + 'default shape sweeps the window off the end so units settle in '
      + 'order, softly.',
    notFor: 'Arabic by letter (refused: joins would break); random '
      + 'order on body copy (reading order is lost); long text.',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 89,
      props: { text: { text: 'Cut to order.\nPacked with care.', lang: 'en' },
        unit: 'word', shape: 'smooth', smoothness: 60, fromY: 40,
        fromOpacity: 0, frames: 36, offsetFrom: -20, offsetTo: 100,
        size: 120, y: 0.4 },
    },
  },
  props: [
    p.text('text', 'The words and their language; \\n breaks a line.'),
    p.num('size', 'Pixels at the Latin scale; shrunk to fit.',
      { def: 120, min: 50, max: 300 }),
    p.num('y', 'Vertical centre in the safe zone, 0 to 1.',
      { def: 0.5, min: 0, max: 1 }),
    p.oneOf('align', 'Alignment inside the safe width.',
      ['start', 'centre'], 'centre'),
    p.color('color', 'Text colour.', { def: '#ffffff' }),
    p.oneOf('unit', 'What the window selects. Arabic: line or word.',
      ['line', 'word', 'letter'], 'word'),
    p.oneOf('shape', 'Profile of the window across its width.',
      ['square', 'ramp-up', 'ramp-down', 'triangle', 'round', 'smooth'],
      'smooth'),
    p.num('start', 'Window start, percent of the text.',
      { def: 0, min: 0, max: 100 }),
    p.num('end', 'Window end, percent of the text.',
      { def: 100, min: 0, max: 100 }),
    p.num('offsetFrom', 'Window shift at frame 0, percent.',
      { def: -20, min: -200, max: 200 }),
    p.num('offsetTo', 'Window shift when the sweep is done, percent.',
      { def: 100, min: -200, max: 200 }),
    p.num('smoothness', 'Soft edge of the window, percent of its width.',
      { def: 50, min: 0, max: 100 }),
    p.int('frames', 'Frames the window takes to travel.',
      { def: 36, min: 6, max: 90 }),
    p.num('fromY', 'Pixels a covered unit is moved (down for Latin, to '
      + 'the right for Arabic).', { def: 40, min: -200, max: 200 }),
    p.num('fromScale', 'Scale of a fully covered unit.',
      { def: 1, min: 0.5, max: 2 }),
    p.num('fromTurn', 'Degrees a fully covered unit is turned.',
      { def: 0, min: -30, max: 30 }),
    p.num('fromOpacity', 'Opacity of a fully covered unit.',
      { def: 0, min: 0, max: 1 }),
    p.num('fromBlur', 'Blur in pixels of a fully covered unit; 0 for '
      + 'none. Reading text is never blurred at rest.',
    { def: 0, min: 0, max: 20 }),
    p.bool('random', 'Shuffle which unit sits where in the window.',
      { def: false }),
    p.int('seed', 'Shuffle seed.', { def: 1, min: 1, max: 9999 }),
    ...PANEL_PROPS,
  ],
  render,
  band: (pr, env) => {
    const h = linesOf(pr.text.text).length * pr.size * lhOf(pr.text.lang);
    return bandOf(env, clampYEnv(env, pr.y, h), h, pr.size);
  },
  check: (pr, env) => {
    const out: string[] = [];
    if (pr.unit === 'letter' && pr.text.lang === 'ar') {
      out.push('property "unit": Arabic is selected by "line" or "word", '
        + 'never "letter": joined letters must not be split');
    }
    if (pr.end <= pr.start) {
      out.push(`property "end": ${pr.end} is not after start ${pr.start}`);
    }
    if (pr.frames >= env.clipFrames) {
      out.push(`property "frames": the sweep takes ${pr.frames} frames `
        + `but the clip is ${env.clipFrames}; it must be at rest to read`);
    }
    return out;
  },
});
