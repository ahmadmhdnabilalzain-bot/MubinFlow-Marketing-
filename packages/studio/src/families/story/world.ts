// One world for the whole film: each beat's moment stands at a station,
// and a camera travels between them. A moment enters from where the
// camera comes, floats while it holds, and leaves where it goes, so the
// beats join in one movement and nothing on screen stands still.
import { bezier } from '../../core';
import type { Ctx, StudioNode } from '../../node';
import { p, type PropSpec } from '../../props';
import { clamp01, layer } from './kit';

/** Frames of one camera travel; beats overlap by this much. */
export const TRAVEL = 18;

export interface Station { enterX: number; exitX: number; travel: number }

export const STATION_PROPS: PropSpec[] = [
  p.int('enterX', 'Where the moment comes from, px; 0 rises in place.',
    { def: 0, min: -1200, max: 1200 }),
  p.int('exitX', 'Where it leaves to, px; 0 fades in place.',
    { def: 0, min: -1200, max: 1200 }),
  p.int('travel', 'Frames of arriving and leaving; 0 to hold.',
    { def: TRAVEL, min: 0, max: 40 }),
];

export const glide = (t: number): number =>
  bezier([0.6, 0, 0.2, 1], t);

/** The moment as the camera sees it on this frame. */
export function station(ctx: Ctx, pr: Station, nodes: StudioNode[],
  origin = '540px 900px'): StudioNode {
  const f = ctx.frame;
  const n = pr.travel;
  const inK = n && pr.enterX !== -1 ? glide(clamp01(f / n)) : 1;
  const out = n && pr.exitX !== -1
    ? glide(clamp01((f - (ctx.length - 1 - n)) / n)) : 0;
  const x = pr.enterX * (1 - inK) + pr.exitX * out;
  const y = 11 * Math.sin(f / 15) + (pr.enterX ? 0 : 90 * (1 - inK));
  const s = 0.975 + 0.04 * (f / Math.max(1, ctx.length))
    - (pr.enterX ? 0 : 0.06 * (1 - inK)) - (pr.exitX ? 0 : 0.05 * out);
  const turn = 2.4 * Math.sin(f / 40) + x * 0.014;
  const fade = (pr.enterX ? 1 : inK) * (pr.exitX ? 1 : 1 - out);
  return layer(ctx, 'st', nodes, { opacity: n ? fade : 1,
    transformOrigin: origin, transform: `translate(${x}px, ${y}px) `
      + `perspective(2000px) rotateY(${turn}deg) scale(${s})` });
}
