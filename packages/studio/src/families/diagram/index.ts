// An animated flow diagram: boxes for the steps of a process, shown
// one after another, each linked to the next by a line that draws and
// then carries moving dots. Arabic mirrors the grid and reads right
// to left.
import { defineComponent } from '../../component';
import type { Family } from '../../family';
import type { Canvas, Ctx, Safe, StudioNode } from '../../node';
import { p, type TextValue } from '../../props';
import { exitFade, fitPx, linesOf, scaled } from '../../textkit';
import { digitsOf, textAt } from '../graphics/chartkit';
import { layer } from '../graphics/strokekit';
import { CASES } from './cases';
import {
  dOf, dotAt, edgeDraw, endOf, headD, nodeIn, POP, pointAt, route,
  type Pt, type Timing,
} from './edges';
import { crowded, layout, type Place, type Rect } from './layout';

interface Props {
  steps: TextValue[];
  cols: number;
  y: number;
  fill: string;
  line: string;
  accent: string;
  color: string;
  digits: 'western' | 'eastern';
  delay: number;
  stepFrames: number;
  dotFrames: number;
  dots: number;
  exitFrames: number;
}

const MIN_STEPS = 2;
const MAX_STEPS = 8;
const MAX_LABEL = 30;
const MAX_LINES = 3;
const PAD = 22;
/** A box is solid from its first frames, so a label is never read
 * over a half-faded box: the pop is mostly the scale. */
const SOLID = 4;

const timing = (pr: Props): Timing => ({ delay: pr.delay,
  stepFrames: pr.stepFrames, dotFrames: pr.dotFrames });

const rtlOf = (pr: Props): boolean => pr.steps[0]?.lang === 'ar';

/** Where the boxes sit, for a canvas and its safe zone. */
export function placeOf(
  pr: Props, env: { canvas: Canvas; safe: Safe },
): Place {
  const { canvas: c, safe: s } = env;
  return { n: pr.steps.length, cols: pr.cols, y: pr.y, rtl: rtlOf(pr),
    k: c.width / 1080,
    box: { x: s.left, y: s.top, w: c.width - s.left - s.right,
      h: c.height - s.top - s.bottom } };
}

/** Every run between neighbouring boxes, in step order. */
export const linksOf = (rects: readonly Rect[]): Pt[][] =>
  rects.slice(1).map((b, i) => route(rects[i] as Rect, b));

function boxNode(
  ctx: Ctx, pr: Props, i: number, r: Rect, fade: number,
): StudioNode {
  const k = ctx.canvas.width / 1080;
  const rtl = rtlOf(pr);
  const tv = pr.steps[i] as TextValue;
  const badge = r.h * 0.42;
  const lw = r.w - badge - PAD * k * 3;
  const px = fitPx(ctx, tv, 34 * k, lw);
  const lines = linesOf(tv.text).length;
  const lh = (tv.lang === 'ar' ? 1.3 : 1.08) * scaled(ctx, tv.lang, px);
  const edge = PAD * k;
  const bx = rtl ? r.w - edge - badge : edge;
  const num = { text: digitsOf(String(i + 1), pr.digits),
    lang: pr.digits === 'eastern' ? 'ar' as const : 'en' as const };
  const npx = badge * 0.5;
  const inn = nodeIn(timing(pr), i, ctx.frame);
  return { key: `n${i}`, tag: 'div', style: { position: 'absolute',
    left: r.x, top: r.y, width: r.w, height: r.h, background: pr.fill,
    borderRadius: 26 * k, opacity: Math.min(inn * SOLID, 1, fade),
    transform: `scale(${0.88 + 0.12 * inn})` },
  children: [
    { key: `bd${i}`, tag: 'div', style: { position: 'absolute', left: bx,
      top: (r.h - badge) / 2, width: badge, height: badge,
      borderRadius: badge / 2, background: pr.accent } },
    textAt(ctx, `bn${i}`, num, { x: bx, w: badge, px: npx, weight: 700,
      y: (r.h - npx * 1.3) / 2, color: '#14202b', align: 'center' }),
    textAt(ctx, `l${i}`, tv, { px, weight: 700, color: pr.color, w: lw,
      x: rtl ? edge : edge * 2 + badge, y: (r.h - lines * lh) / 2,
      align: rtl ? 'right' : 'left' }),
  ] };
}

function linkNodes(
  ctx: Ctx, pr: Props, runs: Pt[][], fade: number,
): StudioNode[] {
  const k = ctx.canvas.width / 1080;
  return runs.flatMap((pts, i) => {
    const draw = edgeDraw(timing(pr), i, ctx.frame);
    const dots = Array.from({ length: pr.dots }, (_, j) => {
      const u = dotAt(timing(pr), i, j, pr.dots, ctx.frame);
      const at = pointAt(pts, u ?? 0);
      return { key: `d${i}-${j}`, tag: 'circle' as const,
        attrs: { cx: at[0], cy: at[1], r: 9 * k, fill: pr.accent },
        style: { opacity: u === null ? 0 : fade } };
    });
    return [
      { key: `e${i}`, tag: 'path' as const, attrs: { d: dOf(pts, draw),
        fill: 'none', stroke: pr.line, 'stroke-width': 6 * k,
        'stroke-linecap': 'round' },
      style: { opacity: draw > 0 ? fade : 0 } },
      { key: `h${i}`, tag: 'path' as const, attrs: { d: headD(pts, 22 * k),
        fill: pr.line }, style: { opacity: draw >= 1 ? fade : 0 } },
      ...dots,
    ];
  });
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const rects = layout(placeOf(pr, ctx));
  const fade = exitFade(ctx, pr.exitFrames);
  const links = layer('links', ctx.canvas.width, ctx.canvas.height,
    linkNodes(ctx, pr, linksOf(rects), fade));
  return [links, ...rects.map((r, i) => boxNode(ctx, pr, i, r, fade))];
}

export function problems(
  pr: Props, env: { canvas: Canvas; safe: Safe; clipFrames: number },
): string[] {
  const out: string[] = [];
  const n = pr.steps.length;
  if (n < MIN_STEPS || n > MAX_STEPS) {
    out.push(`property "steps": a flow takes ${MIN_STEPS} to `
      + `${MAX_STEPS} steps, not ${n}`);
  }
  if (new Set(pr.steps.map((s) => s.lang)).size > 1) {
    out.push('property "steps": mix no languages in one diagram');
  }
  if (pr.steps.some((s) => s.text.length > MAX_LABEL
    || linesOf(s.text).length > MAX_LINES)) {
    out.push(`property "steps": a step is at most ${MAX_LABEL} letters `
      + `and ${MAX_LINES} lines so it fits its box`);
  }
  if (n >= MIN_STEPS) out.push(...crowded(placeOf(pr, env)));
  if (endOf(timing(pr), n) >= env.clipFrames) {
    out.push(`property "stepFrames": the last box is in at frame `
      + `${endOf(timing(pr), n)}, but the clip is ${env.clipFrames}; `
      + 'the diagram must be drawn before it is read');
  }
  return out;
}

export const flowDiagram = defineComponent<Props>({
  meta: {
    id: 'flow-diagram',
    family: 'diagram',
    purpose: 'The steps of a process as boxes shown one after another, '
      + 'each joined to the next by a line that draws and then carries '
      + 'moving dots. Boxes sit on a snake grid so a line is always one '
      + 'short run through a gap and never crosses a label. Arabic '
      + 'mirrors the grid and reads right to left.',
    notFor: 'Branches, loops or merging paths (one chain of 2 to 8 '
      + 'steps); long sentences in a box; a map or a chart of data.',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 119,
      props: { cols: 2, stepFrames: 16, delay: 6,
        steps: ['Customer enquires', 'Slot offered', 'Deposit paid',
          'Booking confirmed', 'Reminder sent']
          .map((text) => ({ text, lang: 'en' })) },
    },
  },
  props: [
    p.texts('steps', `One label for each step, ${MIN_STEPS} to `
      + `${MAX_STEPS}, same language; \\n for a second line.`),
    p.int('cols', 'Boxes in a row (1 for a column, 2 for a snake).',
      { def: 2, min: 1, max: 4 }),
    p.num('y', 'Vertical centre of the diagram in the safe zone, 0 to 1.',
      { def: 0.5, min: 0, max: 1 }),
    p.color('fill', 'Box colour.', { def: '#14202b' }),
    p.color('line', 'Line and arrow colour.', { def: '#8fa6b8' }),
    p.color('accent', 'Number badge and dot colour.', { def: '#f2b84b' }),
    p.color('color', 'Label colour.', { def: '#ffffff' }),
    p.oneOf('digits', 'Western or Eastern Arabic-Indic numerals.',
      ['western', 'eastern'], 'western'),
    p.int('delay', 'Frames before the first box shows.',
      { def: 6, min: 0, max: 120 }),
    p.int('stepFrames', `Frames from one box to the next (at least `
      + `${POP + 4}).`, { def: 16, min: POP + 4, max: 90 }),
    p.int('dotFrames', 'Frames a dot takes to cross one line.',
      { def: 30, min: 8, max: 120 }),
    p.int('dots', 'Dots on each line.', { def: 2, min: 1, max: 4 }),
    p.int('exitFrames', 'Frames of fade at the clip end.',
      { def: 0, min: 0, max: 60 }),
  ],
  render,
  check: (pr, env) => problems(pr, env),
});

export const family: Family = {
  id: 'diagram',
  title: 'Flow diagram',
  components: [flowDiagram],
  cases: CASES,
  joins: [],
  moves: [],
  finishes: [],
};
