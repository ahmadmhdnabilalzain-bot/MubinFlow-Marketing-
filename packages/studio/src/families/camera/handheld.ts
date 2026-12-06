import { defineMove } from '../../camera';
import { clamp, p, seeded } from './kit';
import { zoomToCover } from './cover';

interface Props {
  amplitude: number;
  speed: number;
  octaves: number;
  roll: number;
  seed: number;
  fade: number;
  impact: number;
  impactAt: number;
  nearest: number;
}

const IMPACT_HZ = 9;
const IMPACT_DECAY = 7;
const TOP_HZ = 4;
const stepOf = (o: number): number => 1 + o * 0.75;

/** A smooth number in -1 to 1 at time t: sines at 1, 1.75 and 2.5
 * times `speed`, phases and small detunes from the seed. */
export function noise(seed: number, axis: number, speed: number,
  octaves: number, t: number): number {
  const rnd = seeded(seed * 7919 + axis * 104729);
  let sum = 0;
  let norm = 0;
  for (let o = 0; o < octaves; o++) {
    const f = speed * stepOf(o) * (0.9 + rnd() * 0.2);
    const phase = rnd() * Math.PI * 2;
    const w = 1 / (o + 1);
    sum += w * Math.sin(2 * Math.PI * f * t + phase);
    norm += w;
  }
  return sum / norm;
}

const smooth = (x: number): number => x * x * (3 - 2 * x);

/** Share of the effect at progress t: fades in and out over `fade`. */
export function envelope(t: number, frames: number, fade: number): number {
  if (fade <= 0) return 1;
  const f = t * (frames - 1);
  const span = Math.min(fade, (frames - 1) / 2);
  return smooth(clamp(Math.min(f, frames - 1 - f) / span, 0, 1));
}

/** The decaying hit, in -1 to 1, `sec` seconds after it lands. */
export function hit(sec: number): number {
  if (sec <= 0) return 0;
  return Math.sin(2 * Math.PI * IMPACT_HZ * sec)
    * Math.exp(-IMPACT_DECAY * sec);
}

const peak = (pr: Props): number => pr.amplitude + pr.impact;

export const handheld = defineMove<Props>({
  meta: {
    id: 'handheld',
    family: 'camera',
    purpose: 'A camera that is never quite still: slow drift and '
      + 'breath, a hair of roll, as if held by hand, and optionally one '
      + 'hit that shakes and settles. Seeded, so the same numbers give '
      + 'the same shot. It fades in and out at the ends of its window, '
      + 'and the covering zoom is worked for the movement. Keep type '
      + 'on a fixed track.',
    notFor: 'Anything over copy or a logo (put those on a fixed track '
      + 'and keep the amplitude under 1 per cent); a looping full-frame '
      + 'wobble; a picture that must read as locked off.',
    example: { from: 0, to: 119, props: { amplitude: 0.4, speed: 1.2,
      octaves: 2, roll: 0.15, seed: 7, fade: 15, impact: 0,
      impactAt: 0.5, nearest: 1 } },
  },
  props: [
    p.num('amplitude', 'Drift in per cent of the width, at depth 1 '
      + '(1 at most: more reads as shake).', { min: 0.1, max: 1, def: 0.4 }),
    p.num('speed', 'Base rate in hertz.', { min: 0.5, max: 3, def: 1.2 }),
    p.int('octaves', 'Layers of movement, 1 to 3.',
      { min: 1, max: 3, def: 2 }),
    p.num('roll', 'Degrees of roll at most.', { min: 0, max: 0.5, def: 0.15 }),
    p.int('seed', 'Seed: the same seed gives the same shot.',
      { min: 0, max: 99999, def: 1 }),
    p.int('fade', 'Frames the effect takes to arrive and to leave.',
      { min: 0, max: 60, def: 15 }),
    p.num('impact', 'Extra per cent of the width for one hit; 0 for '
      + 'none.', { min: 0, max: 3, def: 0 }),
    p.num('impactAt', 'Where in the window the hit lands, 0 to 1.',
      { min: 0, max: 1, def: 0.5 }),
    p.num('nearest', 'The smallest depth of any track the camera '
      + 'moves; the covering zoom is worked for it.',
    { min: 0.25, max: 20, def: 1 }),
  ],
  at(pr, t, env) {
    const sec = (t * (env.frames - 1)) / env.fps;
    const w = env.canvas.width;
    const e = envelope(t, env.frames, pr.fade);
    const px = (w * pr.amplitude) / 100;
    const hitSec = sec - pr.impactAt * ((env.frames - 1) / env.fps);
    const big = (w * pr.impact) / 100 * hit(hitSec);
    const n = (a: number): number => noise(pr.seed, a, pr.speed,
      pr.octaves, sec);
    const x = e * (px * n(0) + big);
    const y = e * (px * n(1) + big * 0.6);
    const roll = e * (pr.roll * n(2) + 0.4 * pr.impact * hit(hitSec));
    const reach = (w * peak(pr)) / 100;
    const zoom = zoomToCover(pr.nearest, pr.roll + pr.impact * 0.4,
      reach, reach, w, env.canvas.height);
    return { x, y, roll, zoom: 1 + (zoom - 1) * e };
  },
  check(pr, env) {
    const out: string[] = [];
    const top = pr.speed * stepOf(pr.octaves - 1) * 1.1;
    if (top > TOP_HZ) {
      out.push(`speed ${pr.speed} with ${pr.octaves} octaves reaches `
        + `${top.toFixed(1)} Hz; hand movement stays under ${TOP_HZ}: `
        + 'lower "speed" or "octaves"');
    }
    if (env.frames < 30) {
      out.push(`a ${env.frames}-frame handheld window is too short to `
        + 'read: give it 30 frames or more');
    }
    return out;
  },
});
