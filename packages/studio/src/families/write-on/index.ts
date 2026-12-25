// Write-on: a word is written on, edge first, then filled, from the
// side it is read from. The word is a whole-run outline (shaped before
// the render, so Arabic keeps its joins) drawn as one path; the last
// frame is that plain path and nothing else.
import { defineComponent } from '../../component';
import { ease, progress, type EaseName } from '../../easing';
import type { Family } from '../../family';
import type { Ctx, StudioNode } from '../../node';
import { p, type TextValue } from '../../props';
import { bandOf } from '../../scrim';
import { clampY, clampYEnv, safeHeight, safeWidth } from '../../textkit';
import { CASES, DUBAI, propsOf } from './cases';
import { contoursOf, outlineFault, wholePath } from './outline';
import {
  dirOf, drawnAt, edgeOpacity, fillOf, ranksOf, sweepBox, traceOf,
} from './reveal';

interface Props {
  text: TextValue;
  outline: string;
  outlineWidth: number;
  outlineAscent: number;
  outlineDescent: number;
  span: number;
  y: number;
  align: 'start' | 'centre';
  color: string;
  edge: number;
  delay: number;
  duration: number;
  ease: EaseName;
}

const shape = (pr: Props) => ({ d: pr.outline, width: pr.outlineWidth,
  ascent: pr.outlineAscent, descent: pr.outlineDescent });

/** Progress of the writing at a frame, eased, 0 to 1. */
export const writtenAt = (pr: Props, frame: number): number =>
  ease(pr.ease, progress(frame, pr.delay, pr.duration));

/** The plain frame: the whole outline, filled, nothing else. */
export function plainNodes(pr: Props): StudioNode[] {
  return [{ key: 'plain', tag: 'path',
    attrs: { d: wholePath(pr.outline), fill: pr.color } }];
}

/** The nodes inside the svg for progress p (1 is the plain frame). */
export function writingNodes(
  pr: Props, clipId: string, prog: number, unitsPerPx: number,
): StudioNode[] {
  if (prog >= 1) return plainNodes(pr);
  const cs = contoursOf(pr.outline);
  const dir = dirOf(pr.text.lang);
  const id = `wo-${clipId}`.replace(/[^a-z0-9-]/gi, '_');
  const box = sweepBox(dir, fillOf(prog), pr.outlineWidth);
  const full = pr.outlineAscent + pr.outlineDescent;
  const ranks = ranksOf(cs, dir);
  const edges = cs.map((c, i): StudioNode => {
    const t = drawnAt(ranks[i] as number, cs.length, traceOf(prog));
    return { key: `e${i}`, tag: 'path', attrs: { d: c.d, fill: 'none',
      stroke: pr.color, 'stroke-width': pr.edge * unitsPerPx,
      'stroke-linejoin': 'round', pathLength: 1,
      'stroke-dasharray': '1 1', 'stroke-dashoffset': 1 - t },
    style: { opacity: t > 0 ? edgeOpacity(prog) : 0 } };
  });
  return [
    { key: 'defs', tag: 'defs', children: [{ key: 'clip', tag: 'clipPath',
      attrs: { id }, children: [{ key: 'cr', tag: 'rect',
        attrs: { x: box.x, y: -pr.outlineAscent, width: box.w,
          height: full } }] }] },
    { key: 'fill', tag: 'g', attrs: { 'clip-path': `url(#${id})` },
      children: plainNodes(pr) },
    ...edges,
  ];
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const lang = pr.text.lang;
  const w = safeWidth(ctx) * pr.span;
  const h = (w * (pr.outlineAscent + pr.outlineDescent)) / pr.outlineWidth;
  const y = clampY(ctx, pr.y, h);
  const free = safeWidth(ctx) - w;
  const left = ctx.safe.left + (pr.align === 'centre' ? free / 2
    : lang === 'ar' ? free : 0);
  const svg: StudioNode = { key: 'wo', tag: 'svg',
    attrs: { width: w, height: h, viewBox: `0 ${-pr.outlineAscent} `
      + `${pr.outlineWidth} ${pr.outlineAscent + pr.outlineDescent}` },
  style: { position: 'absolute', left: 0, top: 0, overflow: 'visible' },
  children: writingNodes(pr, ctx.clipId, writtenAt(pr, ctx.frame),
    pr.outlineWidth / w) };
  return [{ key: 'box', tag: 'div', ink: true, lang, dir: dirOf(lang),
    style: { position: 'absolute', left, width: w, height: h,
      top: ctx.safe.top + safeHeight(ctx) * y,
      transform: 'translateY(-50%)', color: pr.color }, children: [svg] }];
}

export const writeOn = defineComponent<Props>({
  meta: {
    id: 'write-on',
    family: 'write-on',
    purpose: 'One word or short line is written on: its edge is drawn '
      + 'shape after shape from the side it is read from (left for '
      + 'English, right for Arabic), then filled; the last frame is the '
      + 'plain word.',
    notFor: 'More than one line; body copy; text that must stay '
      + 'selectable or change at run time (the outline is made before '
      + 'the render, from the font, for one fixed word).',
    languages: ['en', 'ar'],
    example: { from: 0, to: 71, props: {
      text: { text: 'Dubai', lang: 'en' }, ...propsOf(DUBAI), y: 0.4 } },
  },
  props: [
    p.text('text', 'The word, one line; it says which way it is read.'),
    p.str('outline', 'Path data of the whole word, shaped as one run '
      + 'by our shaper (vector-kit, Noto Sans Bold, 200 units); any '
      + 'other path is refused.'),
    p.num('outlineWidth', 'Advance of the outline, in its own units.',
      { min: 1, max: 100000 }),
    p.num('outlineAscent', 'Room above the baseline, in its units.',
      { min: 0, max: 100000 }),
    p.num('outlineDescent', 'Room below the baseline, in its units.',
      { min: 0, max: 100000 }),
    p.num('span', 'Share of the safe width the word spans.',
      { def: 0.8, min: 0.2, max: 1 }),
    p.num('y', 'Vertical centre in the safe zone, 0 top to 1 bottom.',
      { def: 0.5, min: 0, max: 1 }),
    p.oneOf('align', 'Placement inside the safe width.',
      ['start', 'centre'], 'centre'),
    p.color('color', 'Colour of the edge and the fill.',
      { def: '#ffffff' }),
    p.num('edge', 'Width in pixels of the drawn edge; 0 writes the fill '
      + 'only.', { def: 5, min: 0, max: 24 }),
    p.int('delay', 'Frames before the writing starts.',
      { def: 6, min: 0, max: 90 }),
    p.int('duration', 'Frames the writing takes.',
      { def: 48, min: 12, max: 180 }),
    p.ease('ease', 'Curve of the writing.', 'standard'),
  ],
  render,
  band: (pr, env) => {
    const w = (env.canvas.width - env.safe.left - env.safe.right) * pr.span;
    const h = (w * (pr.outlineAscent + pr.outlineDescent)) / pr.outlineWidth;
    return bandOf(env, clampYEnv(env, pr.y, h), h, h);
  },
  check: (pr, env) => {
    const out: string[] = [];
    if (pr.text.text.includes('\n')) {
      out.push('property "text": write-on takes one line; use one clip '
        + 'for each line');
    }
    const fault = outlineFault(shape(pr));
    if (fault) out.push(`property "outline": ${fault}`);
    const need = pr.delay + pr.duration;
    if (need + 12 >= env.clipFrames) {
      out.push(`property "duration": the writing ends at frame ${need} `
        + `but the clip is ${env.clipFrames}; leave 12 frames at rest `
        + 'to read the word');
    }
    return out;
  },
});

export const family: Family = {
  id: 'write-on',
  title: 'Write-on',
  components: [writeOn],
  cases: CASES,
  joins: [],
  moves: [],
  finishes: [],
};
