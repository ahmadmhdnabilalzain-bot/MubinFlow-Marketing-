import { defineJoin } from '../../join';
import { bezier, lerp } from '../../core';
import { p } from '../../props';
import {
  box, fx, inside, RAISE, READINGS, WAYS, wayVector,
  type Reading, type Way,
} from './kit';

interface Props {
  way: Way;
  reading: Reading;
  blur: number;
  settle: number;
}

/** Fast out, fast in, with a long soft landing: the whip. */
const CURVE = [0.7, 0, 0.12, 1] as const;
export const whipPosition = (t: number): number => bezier(CURVE, t);

/** Blur follows the speed of the move, so it is sharp at both ends. */
export function whipBlur(blur: number, t: number): number {
  const h = 0.01;
  const a = Math.min(1, Math.max(0, t));
  if (a <= 0 || a >= 1) return 0;
  const speed = (whipPosition(Math.min(1, a + h))
    - whipPosition(Math.max(0, a - h))) / (Math.min(1, a + h)
    - Math.max(0, a - h));
  return blur * Math.min(1, speed / 2.2);
}

export const whipBlurPush = defineJoin<Props>({
  meta: {
    id: 'whip-blur-push',
    family: 'joins',
    purpose: 'A fast push: the old picture is dragged out of the frame '
      + 'on a directional blur and the next arrives on the same blur, '
      + 'settles, and comes to rest slightly larger than it finishes.',
    notFor: 'A serious, medical or financial piece (use dissolve); a '
      + 'whip at every cut (one hero join a piece); text on screen '
      + 'during the window, because nothing is read through a blur.',
    example: { at: 90, frames: 9, props: { way: 'forward',
      reading: 'ltr', blur: 70, settle: 0.04 } },
  },
  props: [
    p.oneOf('way', 'Where the new picture comes from: forward (the '
      + 'end of the line), back, up or down.', WAYS, 'forward'),
    p.oneOf('reading', 'Reading direction of the piece: an Arabic '
      + 'piece mirrors forward and back.', READINGS, 'ltr'),
    p.num('blur', 'Peak blur in pixels along the travel, at the '
      + 'fastest frame.', { min: 0, max: 120, def: 70 }),
    p.num('settle', 'How much larger the new picture starts, as a '
      + 'share; it lands at its own size.', { min: 0, max: 0.12,
      def: 0.04 }),
  ],
  check(pr, env) {
    return env.frames < 5 || env.frames > 14
      ? ['frames must be 5 to 14 for a whip: shorter reads as a glitch, '
        + 'longer as a slow push (use cover-reveal-slide)'] : [];
  },
  apply(pr, t, env) {
    const [vx, vy] = wayVector(pr.way, pr.reading);
    const k = whipPosition(t);
    const { width: w, height: h } = env.canvas;
    const sd = fx(whipBlur(pr.blur, t));
    const blurAxis = vx !== 0 ? `${sd} 0` : `0 ${sd}`;
    const filters = sd > 0.05 ? [{ name: 'feGaussianBlur',
      attrs: { stdDeviation: blurAxis, edgeMode: 'duplicate' } }] : [];
    const move = (d: number, lap = 0) => `translate(`
      + `${fx(d * vx * w - lap * vx)}px, ${fx(d * vy * h - lap * vy)}px)`;
    const grow = fx(1 + pr.settle * (1 - k));
    // The new picture overlaps the old by the blur, so its soft edge
    // lies on the old picture and no dark seam shows between them.
    return {
      out: { ...box([move(-k)]), filters },
      in: { ...box([move(1 - k, 3 * sd), `scale(${grow})`],
        inside(t) ? { zIndex: RAISE } : {}), filters },
    };
  },
});
