import { defineJoin } from '../../join';
import { bezier, lerp } from '../../core';
import { p } from '../../props';
import { fx, inside, RAISE } from './kit';

interface Props {
  x: number;
  y: number;
  scale: number;
  arrive: number;
  blur: number;
  flash: number;
  flashColor: string;
}

/** Slow in, then a dive: exponential in for the old, out for the new. */
const IN = [0.3, 0.1, 0.7, 0.6] as const;
const OUT = [0.2, 0.55, 0.25, 1] as const;

const smooth = (a: number, b: number, t: number): number => {
  const k = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

/** Peak of the blur and the light is the middle of the window. */
export const zoomPeak = (t: number): number =>
  Math.sin(Math.PI * Math.min(1, Math.max(0, t)));

export const zoomThrough = defineJoin<Props>({
  meta: {
    id: 'zoom-through',
    family: 'joins',
    purpose: 'The camera dives into the frame: the old picture scales '
      + 'up into a point, softens and goes to light, and the next '
      + 'appears at that point, a little large, and settles.',
    notFor: 'A change with no matched shape or bright point to dive '
      + 'into (it reads as a zoom effect); repeated jumps; any text on '
      + 'screen through the window.',
    example: { at: 90, frames: 15, props: { x: 0.5, y: 0.5, scale: 2,
      arrive: 1.4, blur: 14, flash: 0.3, flashColor: '#ffffff' } },
  },
  props: [
    p.num('x', 'Point dived into, across the frame, 0 to 1. Keep it in '
      + 'the middle third on a phone.', { min: 0.2, max: 0.8, def: 0.5 }),
    p.num('y', 'Point dived into, down the frame, 0 to 1.',
      { min: 0.25, max: 0.7, def: 0.5 }),
    p.num('scale', 'How large the old picture grows before it goes.',
      { min: 1.4, max: 2.4, def: 2 }),
    p.num('arrive', 'How large the new picture is when it appears; '
      + 'it settles to its own size, so the dive seems to carry on '
      + 'through. Below 1 it would show the frame edge.',
    { min: 1.05, max: 1.8, def: 1.4 }),
    p.num('blur', 'Peak softness in pixels, at the middle.',
      { min: 0, max: 24, def: 14 }),
    p.num('flash', 'Light laid over the point at the middle, 0 to 0.4.',
      { min: 0, max: 0.4, def: 0.3 }),
    p.color('flashColor', 'Colour of that light.', { def: '#ffffff' }),
  ],
  check(pr, env) {
    return env.frames < 12 || env.frames > 20
      ? ['frames must be 12 to 20 for a zoom through'] : [];
  },
  apply(pr, t, env) {
    const { width: w, height: h } = env.canvas;
    const origin = `${fx(pr.x * 100)}% ${fx(pr.y * 100)}%`;
    // The old picture has dived by 60 per cent of the window, the new
    // one starts at a quarter and has landed at the end.
    const kOut = bezier(IN, Math.min(1, t / 0.62));
    const kIn = bezier(OUT, Math.min(1, Math.max(0, (t - 0.3) / 0.7)));
    const sd = fx(pr.blur * zoomPeak(t));
    const filters = sd > 0.05 ? [{ name: 'feGaussianBlur',
      attrs: { stdDeviation: sd, edgeMode: 'duplicate' } }] : [];
    const glow = fx(pr.flash * zoomPeak(t) ** 2);
    const px = fx(pr.x * w);
    const py = fx(pr.y * h);
    return {
      out: { style: { transform: `scale(${fx(lerp(1, pr.scale, kOut))})`,
        transformOrigin: origin,
        opacity: fx(1 - smooth(0.45, 0.62, t)) }, filters },
      in: { style: { transform: `scale(${fx(lerp(pr.arrive, 1, kIn))})`,
        transformOrigin: origin,
        opacity: fx(smooth(0.45, 0.62, t)),
        ...(inside(t) ? { zIndex: RAISE } : {}) }, filters },
      ...(glow > 0.001 ? { over: [{ key: 'light', tag: 'div' as const,
        style: { position: 'absolute', left: 0, top: 0, width: w,
          height: h, opacity: glow, mixBlendMode: 'screen',
          background: `radial-gradient(circle at ${px}px ${py}px, `
            + `${pr.flashColor}, transparent ${fx(w * 0.7)}px)` } }] }
        : {}),
    };
  },
});
