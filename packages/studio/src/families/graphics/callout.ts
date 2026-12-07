import { defineComponent } from '../../component';
import { clamp, ease, progress } from '../../easing';
import type { Ctx, StudioNode } from '../../node';
import { p, type TextValue } from '../../props';
import {
  cssFamily, exitFade, fitPx, pickFont, safeWidth, textStyle,
} from '../../textkit';
import {
  grown, leader, shaken, strokesOf, windows, type Kind,
} from './calloutkit';
import type { Box } from './pathkit';
import { layer, strokeNodes } from './strokekit';

interface Props {
  kind: Kind;
  x: number;
  y: number;
  w: number;
  h: number;
  padding: number;
  roughness: number;
  seed: number;
  width: number;
  color: string;
  label?: TextValue;
  labelSide: 'above' | 'below';
  labelColor: string;
  labelPanel: string;
  delay: number;
  draw: number;
  exitFrames: number;
}

const PX = 44;
const GAP = 90;

const targetOf = (pr: Props, ctx: Ctx): Box => ({
  x: ctx.canvas.width * pr.x, y: ctx.canvas.height * pr.y,
  w: ctx.canvas.width * pr.w, h: ctx.canvas.height * pr.h });

/** Where the label panel sits: centred on the target, kept in the safe
 * zone, above or below the padded mark. */
export function labelBox(
  pr: Props, ctx: Ctx, mark: Box, w: number, h: number,
): Box {
  const cx = clamp(mark.x + mark.w / 2, ctx.safe.left + w / 2,
    ctx.canvas.width - ctx.safe.right - w / 2);
  const top = pr.labelSide === 'above' ? mark.y - GAP - h
    : mark.y + mark.h + GAP;
  const lo = ctx.safe.top;
  const hi = ctx.canvas.height - ctx.safe.bottom - h;
  return { x: cx - w / 2, y: clamp(top, lo, Math.max(lo, hi)), w, h };
}

function strokes(pr: Props, ctx: Ctx, mark: Box, k: number): StudioNode[] {
  const rtl = pr.label?.lang === 'ar';
  const set = shaken(strokesOf(pr.kind, mark, rtl),
    pr.roughness * 3 * k, pr.seed);
  const t = progress(ctx.frame, pr.delay, pr.draw);
  const fade = exitFade(ctx, pr.exitFrames);
  const hl = pr.kind === 'highlight';
  return windows(set.length).flatMap(([a, b], i) => {
    const e = ease('standard', clamp((t - a) / (b - a), 0, 1));
    return strokeNodes(`m${i}`, set[i] as never, 0, e, { cap: 'round',
      width: (hl ? mark.h * 0.9 : pr.width * k), color: pr.color,
      opacity: (hl ? 0.45 : 1) * fade });
  });
}

function labelNodes(
  pr: Props, ctx: Ctx, mark: Box, k: number,
): StudioNode[] {
  if (!pr.label) return [];
  const font = pickFont(ctx.fonts, pr.label.lang, 700);
  const maxW = safeWidth(ctx) * 0.8;
  const px = fitPx(ctx, pr.label, 44, maxW - PX * 2);
  const tw = ctx.measure(pr.label.text.split('\n')[0] as string,
    cssFamily(font), font.weight, px * font.scale);
  const w = tw + PX * 2;
  const h = px * Number(textStyle(ctx, pr.label.lang, px).lineHeight)
    * font.scale + 44;
  const box = labelBox(pr, ctx, mark, w, h);
  const into = ease('expoOut', progress(ctx.frame, pr.delay + pr.draw + 6,
    6));
  const lead = ease('standard', progress(ctx.frame, pr.delay + pr.draw, 6));
  const edge = pr.labelSide === 'above' ? box.y + box.h : box.y;
  const start = pr.labelSide === 'above' ? mark.y : mark.y + mark.h;
  const path = leader([mark.x + mark.w / 2, start],
    [box.x + box.w / 2, edge]);
  const fade = exitFade(ctx, pr.exitFrames);
  return [layer('leadart', ctx.canvas.width, ctx.canvas.height,
    strokeNodes('lead', path, 0, lead, { cap: 'round',
      width: 3 * k, color: pr.color, opacity: fade }), true),
  { key: 'tag', tag: 'div', style: { position: 'absolute', left: box.x,
    top: box.y, width: box.w, height: box.h, borderRadius: box.h / 2,
    background: pr.labelPanel, opacity: into * fade,
    transform: `scale(${0.9 + 0.1 * into})` }, children: [
    { key: 'text', tag: 'div', ink: true, text: pr.label.text,
      lang: pr.label.lang, dir: pr.label.lang === 'ar' ? 'rtl' : 'ltr',
      style: { ...textStyle(ctx, pr.label.lang, px,
        { color: pr.labelColor }), position: 'absolute', left: 0,
      width: box.w, top: 0, height: box.h, display: 'flex',
      alignItems: 'center', justifyContent: 'center' } }] }];
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const k = ctx.canvas.width / 1080;
  const mark = grown(targetOf(pr, ctx), pr.padding * k);
  return [layer('art', ctx.canvas.width, ctx.canvas.height,
    strokes(pr, ctx, mark, k), true), ...labelNodes(pr, ctx, mark, k)];
}

export const callout = defineComponent<Props>({
  meta: {
    id: 'gfx-callout',
    family: 'graphics',
    purpose: 'A mark drawn round or to the thing it points at (a circle, '
      + 'underline, box, bracket, highlight or cross), with a leader '
      + 'line to one short label on a solid pill.',
    notFor: 'More than three marks in one beat; a mark that covers the '
      + 'thing it points at (the highlight is see-through, the rest only '
      + 'outline); long copy.',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 89,
      props: { kind: 'circle', x: 0.3, y: 0.42, w: 0.4, h: 0.12,
        roughness: 1, label: { text: 'Fresh daily', lang: 'en' } },
    },
  },
  props: [
    p.oneOf('kind', 'The mark.', ['circle', 'underline', 'box', 'bracket',
      'highlight', 'crossed-off'], 'circle'),
    p.num('x', 'Target left, share of the canvas width.',
      { min: 0, max: 1 }),
    p.num('y', 'Target top, share of the canvas height.',
      { min: 0, max: 1 }),
    p.num('w', 'Target width, share of the canvas width.',
      { min: 0.02, max: 1 }),
    p.num('h', 'Target height, share of the canvas height.',
      { min: 0.01, max: 1 }),
    p.num('padding', 'Gap between target and mark, px at 1080 (6 to 16).',
      { def: 12, min: 4, max: 40 }),
    p.num('roughness', 'Hand-drawn bend, 0 (clean) to 2.',
      { def: 0, min: 0, max: 2 }),
    p.int('seed', 'Seed of the bend: the same seed, the same hand.',
      { def: 7, min: 1, max: 9999 }),
    p.num('width', 'Stroke width in px at 1080 wide (2 to 5).',
      { def: 4, min: 2, max: 8 }),
    p.color('color', 'Mark colour.', { def: '#f2b84b' }),
    p.text('label', 'One short label on a pill.', { optional: true }),
    p.oneOf('labelSide', 'The label above or below the mark.',
      ['above', 'below'], 'above'),
    p.color('labelColor', 'Label text colour.', { def: '#14202b' }),
    p.color('labelPanel', 'Label pill colour.', { def: '#f2b84b' }),
    p.int('delay', 'Frames before the mark starts.',
      { def: 0, min: 0, max: 300 }),
    p.int('draw', 'Frames the mark takes to draw (9 to 15).',
      { def: 12, min: 4, max: 60 }),
    p.int('exitFrames', 'Frames of fade at the clip end.',
      { def: 6, min: 0, max: 60 }),
  ],
  render,
  band: (pr, env) => {
    if (!pr.label) return null;
    const top = pr.labelSide === 'above'
      ? env.canvas.height * pr.y - GAP - 120 : env.canvas.height
        * (pr.y + pr.h) + GAP;
    return { y0: top / env.canvas.height,
      y1: (top + 120) / env.canvas.height, i0: top / env.canvas.height,
      i1: (top + 120) / env.canvas.height };
  },
  check: (pr, env) => {
    const out: string[] = [];
    if (pr.x + pr.w > 1 || pr.y + pr.h > 1) {
      out.push('property "x": the target box runs past the canvas; keep '
        + 'x + w and y + h within 1');
    }
    if (pr.delay + pr.draw + 12 >= env.clipFrames) {
      out.push(`property "draw": the label is in at frame `
        + `${pr.delay + pr.draw + 12}, but the clip is ${env.clipFrames}`);
    }
    return out;
  },
});
