import { defineComponent } from '../../component';
import type { Family } from '../../family';
import type { Ctx, StudioNode } from '../../node';
import { p } from '../../props';
import { safeHeight, safeWidth } from '../../textkit';
import { parsePath } from '../graphics/pathkit';
import { layer } from '../graphics/strokekit';
import { CASES } from './cases';
import {
  frameAt, pairOf, polygonD, type ShapeKind, type Timing,
} from './morph';

interface Props {
  fromShape: ShapeKind;
  fromPath?: string;
  toShape: ShapeKind;
  toPath?: string;
  points: number;
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
  stroke?: string;
  strokeWidth: number;
  delay: number;
  duration: number;
  ease: Timing['ease'];
  back: boolean;
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const box = { x: ctx.safe.left + safeWidth(ctx) * pr.x,
    y: ctx.safe.top + safeHeight(ctx) * pr.y,
    w: safeWidth(ctx) * pr.w, h: safeHeight(ctx) * pr.h };
  const pair = pairOf({ kind: pr.fromShape, path: pr.fromPath },
    { kind: pr.toShape, path: pr.toPath }, box, pr.points);
  const pts = frameAt(pair, pr, ctx.frame);
  const k = ctx.canvas.width / 1080;
  const node: StudioNode = { key: 'shape', tag: 'path', attrs: {
    d: polygonD(pts), fill: pr.fill, 'stroke-linejoin': 'round',
    ...(pr.stroke ? { stroke: pr.stroke, 'stroke-width': pr.strokeWidth * k }
      : {}) } };
  return [layer('art', ctx.canvas.width, ctx.canvas.height, [node])];
}

const shapes = ['path', 'circle', 'box'];

export const pathMorph = defineComponent<Props>({
  meta: {
    id: 'path-morph',
    family: 'path-morph',
    purpose: 'One closed outline turns into another, such as a logo '
      + 'mark into a circle and back. Both are resampled to the same '
      + 'number of points and matched at the start, so the in-between '
      + 'shapes stay clean.',
    notFor: 'Shapes with holes or several parts (one outline each); '
      + 'a traced raster logo; a mark the brand guards.',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 59,
      props: { fromShape: 'path', fromPath: 'M0 40 L40 0 L80 40 L40 80 Z',
        toShape: 'circle', x: 0.3, y: 0.35, w: 0.4, h: 0.3,
        fill: '#f2b84b', duration: 24, back: true },
    },
  },
  props: [
    p.oneOf('fromShape', 'First outline: path (yours), circle or box.',
      shapes, 'path'),
    p.str('fromPath', 'For fromShape path: absolute commands M L H V C '
      + 'Q Z, any units; fitted into the box.', { optional: true }),
    p.oneOf('toShape', 'Second outline: path (yours), circle or box.',
      shapes, 'circle'),
    p.str('toPath', 'For toShape path: absolute commands M L H V C Q Z.',
      { optional: true }),
    p.int('points', 'Points each outline is resampled to (64 to 256 '
      + 'is smooth).', { def: 128, min: 8, max: 512 }),
    p.num('x', 'Box left in the safe zone, 0 to 1.',
      { def: 0.25, min: 0, max: 1 }),
    p.num('y', 'Box top in the safe zone, 0 to 1.',
      { def: 0.3, min: 0, max: 1 }),
    p.num('w', 'Box width, share of the safe width.',
      { def: 0.5, min: 0.01, max: 1 }),
    p.num('h', 'Box height, share of the safe height.',
      { def: 0.4, min: 0.01, max: 1 }),
    p.color('fill', 'Fill colour of the shape.', { def: '#e8b04b' }),
    p.color('stroke', 'Outline colour (none when left out).',
      { optional: true }),
    p.num('strokeWidth', 'Outline width in px at 1080 wide.',
      { def: 4, min: 1, max: 24 }),
    p.int('delay', 'Frames before the morph starts.',
      { def: 0, min: 0, max: 300 }),
    p.int('duration', 'Frames of one way (24 reads well).',
      { def: 24, min: 2, max: 240 }),
    p.ease('ease', 'Curve of the morph.', 'standard'),
    p.bool('back', 'Return to the first outline after the second.',
      { def: false }),
  ],
  render,
  check: (pr, env) => {
    const out: string[] = [];
    for (const [shape, path, name] of [[pr.fromShape, pr.fromPath,
      'fromPath'], [pr.toShape, pr.toPath, 'toPath']] as const) {
      if (shape !== 'path') continue;
      try { parsePath(path ?? ''); } catch (e) {
        out.push(`property "${name}": ${(e as Error).message}`);
      }
    }
    const end = pr.delay + pr.duration * (pr.back ? 2 : 1);
    if (end > env.clipFrames) {
      out.push(`property "duration": the morph ends at frame ${end}, `
        + `but the clip is ${env.clipFrames}`);
    }
    return out;
  },
});

export const family: Family = {
  id: 'path-morph',
  title: 'Path and shape morph',
  components: [pathMorph],
  cases: CASES,
  joins: [],
  moves: [],
  finishes: [],
};
