import { defineJoin } from '../../join';
import { ease, lerp } from '../../core';
import { p } from '../../props';
import {
  box, fx, inside, RAISE, READINGS, WAYS, wayVector,
  type Reading, type Way,
} from './kit';

type Mode = 'cover' | 'reveal' | 'push';

interface Props {
  mode: Mode;
  way: Way;
  reading: Reading;
  drift: number;
  shadow: number;
  ease: 'standard' | 'decelerate' | 'sineInOut' | 'expoOut';
}

/** The shadow the moving edge casts on what lies under it: on the
 * side the panel has come from, so it falls on the other picture. */
export function edgeShadow(shadow: number, vx: number, vy: number): string {
  if (shadow <= 0) return 'none';
  const k = fx(shadow);
  return `${fx(-vx * 8)}px ${fx(-vy * 8)}px ${fx(30 + 70 * k)}px `
    + `rgba(0, 0, 0, ${fx(0.85 * k)})`;
}

export const coverRevealSlide = defineJoin<Props>({
  meta: {
    id: 'cover-reveal-slide',
    family: 'joins',
    purpose: 'Panels that slide: the new picture slides over the old '
      + '(cover), the old slides off the new (reveal), or both move '
      + 'together with the old a little slower (push), with a soft '
      + 'shadow on the edge that moves.',
    notFor: 'A change against the story direction; text on screen '
      + 'through the window; energy beyond a clean chapter turn (use '
      + 'whip-blur-push).',
    example: { at: 90, frames: 12, props: { mode: 'cover',
      way: 'forward', reading: 'ltr', drift: 0.25, shadow: 0.7,
      ease: 'standard' } },
  },
  props: [
    p.oneOf('mode', 'cover, reveal or push.',
      ['cover', 'reveal', 'push'], 'cover'),
    p.oneOf('way', 'Where the new picture comes from: forward (the '
      + 'end of the line), back, up or down.', WAYS, 'forward'),
    p.oneOf('reading', 'Reading direction of the piece: an Arabic '
      + 'piece mirrors forward and back.', READINGS, 'ltr'),
    p.num('drift', 'In cover, how far the old picture moves while it '
      + 'is covered, and in reveal how far the new one has to travel '
      + 'under the old, as a share of the frame; push ignores it.',
    { min: 0, max: 0.5, def: 0.25 }),
    p.num('shadow', 'Strength of the shadow the moving edge casts.',
      { min: 0, max: 1, def: 0.7 }),
    p.oneOf('ease', 'Curve of the slide.',
      ['standard', 'decelerate', 'sineInOut', 'expoOut'], 'standard'),
  ],
  check(pr, env) {
    return env.frames < 9 || env.frames > 18
      ? ['frames must be 9 to 18 for a slide'] : [];
  },
  apply(pr, t, env) {
    const [vx, vy] = wayVector(pr.way, pr.reading);
    const k = ease(pr.ease, t);
    const { width: w, height: h } = env.canvas;
    const at = (d: number) => `translate(${fx(d * vx * w)}px, `
      + `${fx(d * vy * h)}px)`;
    const shade = inside(t) ? { boxShadow: edgeShadow(pr.shadow, vx, vy) }
      : {};
    const raise = inside(t) ? { zIndex: RAISE } : {};
    if (pr.mode === 'reveal') {
      return { out: box([at(-k)], { ...raise, ...shade }),
        in: box([at(pr.drift * (1 - k))]) };
    }
    const old = pr.mode === 'push' ? k : k * pr.drift;
    return { out: box([at(-old)]),
      in: box([at(1 - k)], { ...raise, ...shade }) };
  },
});
