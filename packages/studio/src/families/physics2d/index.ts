import { defineComponent } from '../../component';
import type { Family } from '../../family';
import type { Ctx, StudioNode } from '../../node';
import { p } from '../../props';
import { layer } from '../graphics/strokekit';
import { type Bake, bake, type BakeConfig } from './bake';
import { type BodySpec, type Pose, hexPoints, reach } from './bodies';
import { CASES } from './cases';

interface Props {
  count: number;
  seed: number;
  gravity: number;
  bounce: number;
  bin: number;
  colors: string;
}

const PALETTE = ['#e8b04b', '#2f8f83', '#d9534f', '#3b6ea5', '#8a5fb0'];

export function configOf(pr: Props, ctx: Ctx): BakeConfig {
  const colors = pr.colors.split(',').map((s) => s.trim()).filter(Boolean);
  const w = ctx.canvas.width;
  return { seed: pr.seed, count: pr.count, width: w,
    left: (w - w * pr.bin) / 2, right: (w + w * pr.bin) / 2,
    height: ctx.canvas.height - ctx.safe.bottom, frames: ctx.length,
    fps: ctx.fps, gravity: pr.gravity, bounce: pr.bounce,
    palette: colors.length ? colors : PALETTE };
}

/** One icon at one pose: the node a replay frame is made of. */
export function bodyNode(i: number, s: BodySpec, q: Pose): StudioNode {
  const at = `translate(${q.x.toFixed(3)} ${q.y.toFixed(3)}) `
    + `rotate(${(q.angle * 180 / Math.PI).toFixed(3)})`;
  const shape: StudioNode = s.kind === 'circle'
    ? { key: `b${i}s`, tag: 'circle', attrs: { r: s.half, fill: s.color } }
    : s.kind === 'box'
      ? { key: `b${i}s`, tag: 'rect', attrs: { x: -s.half, y: -s.half,
        width: 2 * s.half, height: 2 * s.half, rx: s.half * 0.22,
        fill: s.color } }
      : { key: `b${i}s`, tag: 'path', attrs: { fill: s.color,
        d: `M${hexPoints(s.half).map((q2) => q2.join(' ')).join(' L')} Z` } };
  return { key: `b${i}`, tag: 'g', attrs: { transform: at },
    children: [shape] };
}

export function frameOf(b: Bake, frame: number): StudioNode[] {
  const poses = b.poses[Math.min(Math.max(frame, 0), b.poses.length - 1)]!;
  return b.specs.map((s, i) => bodyNode(i, s, poses[i] as Pose));
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const b = bake(configOf(pr, ctx));
  return [layer('art', ctx.canvas.width, ctx.canvas.height,
    frameOf(b, ctx.frame))];
}

export const physics2d = defineComponent<Props>({
  meta: {
    id: 'physics2d',
    family: 'physics2d',
    purpose: 'Icons drop from above the frame, land, bounce and stack '
      + 'on the floor of the canvas. The fall is worked out once, '
      + 'frame by frame, and played back, so every render matches.',
    notFor: 'Text that must be read (it moves); a scene that needs a '
      + 'rigid layout; shapes from a brand mark.',
    languages: ['en', 'ar'],
    example: { from: 0, to: 89, props: { count: 10, seed: 7 } },
  },
  props: [
    p.int('count', 'How many icons drop.', { def: 10, min: 1, max: 40 }),
    p.int('seed', 'Same seed, same drop.', { def: 1, min: 0, max: 99999 }),
    p.num('gravity', 'Pull in metres a second squared (100 px a metre).',
      { def: 18, min: 1, max: 60 }),
    p.num('bounce', 'How lively a landing is, 0 to 1.',
      { def: 0.15, min: 0, max: 0.9 }),
    p.num('bin', 'Width of the floor the icons pile on, share of the '
      + 'canvas width (narrow piles higher).',
      { def: 0.5, min: 0.2, max: 1 }),
    p.str('colors', 'Icon colours, hex codes separated by commas.',
      { def: PALETTE.join(',') }),
  ],
  render,
  check: (pr, env) => (pr.count > 0 && env.clipFrames < 30
    ? ['property "count": the clip is too short for a drop to land'] : []),
});

export const family: Family = {
  id: 'physics2d',
  title: 'Baked 2D physics',
  components: [physics2d],
  cases: CASES,
  joins: [],
  moves: [],
  finishes: [],
};
