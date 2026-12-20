// Particles: a seeded emitter drawn on one canvas over the picture.
// Confetti bursts, dust drifts, sparks fly; each frame is a closed
// form of the seed and the frame number (see emitter.ts).
import { defineComponent } from '../../component';
import type { Family } from '../../family';
import type { Ctx, StudioNode } from '../../node';
import { p } from '../../props';
import { CASES } from './cases';
import {
  particlesAt, slotsOf, type Env, type Particle, type Props,
} from './emitter';
import { KIND_IDS, KINDS, rgbOf } from './kinds';

/** The particles alive at a local frame, for the tests and the draw. */
export function aliveAt(pr: Props, env: Env, frame: number): Particle[] {
  return particlesAt(pr, env, frame, KINDS[pr.kind].place);
}

/** Paints a frame's particles; reads only what it is given. */
export function paint(
  c: CanvasRenderingContext2D, pr: Props, list: readonly Particle[],
): void {
  const k = KINDS[pr.kind];
  for (const q of list) k.paint(c, q, rgbOf(pr, q));
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const { width: w, height: h } = ctx.canvas;
  const list = aliveAt(pr, { canvas: ctx.canvas, safe: ctx.safe,
    fps: ctx.fps }, ctx.frame);
  const draw = (cv: HTMLCanvasElement): void => {
    const c = cv.getContext('2d');
    if (c) paint(c, pr, list);
  };
  return [{ key: 'particles', tag: 'canvas', size: { w, h }, draw,
    style: { position: 'absolute', left: 0, top: 0, width: w, height: h,
      mixBlendMode: KINDS[pr.kind].blend } }];
}

function check(pr: Props): string[] {
  const out: string[] = [];
  if (pr.count > pr.cap) {
    out.push(`count ${pr.count} is above cap ${pr.cap}: lower count or `
      + `raise cap; only ${slotsOf(pr)} particles would be drawn`);
  }
  return out;
}

export const particles = defineComponent<Props>({
  meta: {
    id: 'particles',
    family: 'particles',
    purpose: 'Confetti that bursts and falls, dust that drifts and '
      + 'glints, or sparks that fly and die, drawn on one canvas over '
      + 'the picture. Seeded: the same seed is the same frames. The '
      + 'count never passes the cap; clamp keeps every particle inside '
      + 'the safe zone.',
    notFor: 'Covering type (keep particles clear of text with clamp or '
      + 'the layer order); real smoke, water or fire; hiding a weak '
      + 'picture.',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 89,
      props: { kind: 'confetti', seed: 7, count: 120, x: 0.5, y: 0.45 },
    },
  },
  props: [
    p.oneOf('kind', 'What flies: confetti, dust or sparks.', KIND_IDS,
      'confetti'),
    p.int('seed', 'Seed: the same number gives the same frames.',
      { def: 1, min: 0, max: 999999 }),
    p.int('count', 'Particles wanted (never more than cap).',
      { def: 120, min: 1, max: 400 }),
    p.int('cap', 'Most particles ever alive at once.',
      { def: 240, min: 1, max: 400 }),
    p.num('x', 'Burst point across the frame, 0 left to 1 right; the '
      + 'centre of the area for dust.', { def: 0.5, min: -0.5, max: 1.5 }),
    p.num('y', 'Burst point down the frame, 0 top to 1 bottom.',
      { def: 0.55, min: -0.5, max: 1.5 }),
    p.num('area', 'Dust: share of the frame it is spread over.',
      { def: 1, min: 0.05, max: 2 }),
    p.num('angle', 'Direction in degrees: 0 up, 90 right, 180 down.',
      { def: 0, min: -360, max: 360 }),
    p.num('spread', 'Width of the fan in degrees (confetti, sparks).',
      { def: 70, min: 0, max: 360 }),
    p.num('speed', 'Launch speed in frame widths a second.',
      { def: 1.1, min: 0, max: 4 }),
    p.num('gravity', 'Pull down in frame widths a second squared; '
      + 'below 0 rises.', { def: 1.6, min: -2, max: 6 }),
    p.num('drag', 'Air drag: higher slows a particle sooner.',
      { def: 0.9, min: 0.01, max: 12 }),
    p.num('size', 'Particle size in pixels on a 1080 wide frame.',
      { def: 18, min: 1, max: 120 }),
    p.num('spin', 'Confetti turning, degrees a second.',
      { def: 360, min: 0, max: 1440 }),
    p.num('sway', 'Side to side flutter, pixels on a 1080 wide frame.',
      { def: 12, min: 0, max: 200 }),
    p.int('delay', 'Frames before the first particle is born.',
      { def: 0, min: 0, max: 600 }),
    p.int('burst', 'Frames over which confetti and sparks are born.',
      { def: 4, min: 0, max: 120 }),
    p.int('life', 'Frames a particle lives.',
      { def: 80, min: 4, max: 600 }),
    p.bool('loop', 'Reborn when they die, for steady dust.',
      { def: false }),
    p.bool('clamp', 'Keep every particle inside the safe zone.',
      { def: false }),
    p.num('opacity', 'Peak strength, 0 to 1.',
      { def: 1, min: 0, max: 1 }),
    p.color('color', 'First colour.', { def: '#f2c14e' }),
    p.color('accent', 'Second colour.', { def: '#e4572e' }),
    p.color('tint', 'Third colour.', { def: '#ffffff' }),
  ],
  render,
  check,
});

export const family: Family = {
  id: 'particles',
  title: 'Particles',
  components: [particles],
  cases: CASES,
  joins: [],
  moves: [],
  finishes: [],
};
