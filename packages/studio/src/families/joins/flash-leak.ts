import { defineJoin } from '../../join';
import { p } from '../../props';
import { fx } from './kit';

interface Props {
  look: 'flash' | 'leak';
  color: string;
  peak: number;
  cut: number;
  x: number;
  blend: 'screen' | 'plus-lighter';
}

/** Light at a frame: it rises in 3 frames, falls in 8, as shares of
 * the window, and is highest on the cut. */
export function lightAt(t: number, cut: number): number {
  if (t <= 0 || t >= 1) return 0;
  if (t < cut) return (t / cut) ** 1.6;
  return (1 - (t - cut) / (1 - cut)) ** 2.2;
}

export const flashAndLeak = defineJoin<Props>({
  meta: {
    id: 'flash-and-leak',
    family: 'joins',
    purpose: 'A pass of light over a cut: the old picture is replaced '
      + 'by the new on the brightest frame and the light falls away. '
      + 'A flash fills the frame; a leak is a warm band that sweeps '
      + 'across it. The timing of the piece does not change.',
    notFor: 'A flash more than once in two seconds, or a peak above '
      + '60 per cent (it is a hazard to some viewers, and a cheap one); '
      + 'a serious brand (use dissolve).',
    example: { at: 90, frames: 12, props: { look: 'leak',
      color: '#ffb066', peak: 0.5, cut: 0.4, x: 0.5,
      blend: 'screen' } },
  },
  props: [
    p.oneOf('look', 'flash fills the frame, leak is a warm band.',
      ['flash', 'leak'], 'leak'),
    p.color('color', 'Colour of the light, from the brand palette.',
      { def: '#ffb066' }),
    p.num('peak', 'Strongest the light gets, 0.15 to 0.6.',
      { min: 0.15, max: 0.6, def: 0.5 }),
    p.num('cut', 'Where in the window the cut falls, on the peak.',
      { min: 0.25, max: 0.6, def: 0.4 }),
    p.num('x', 'Where across the frame a leak is centred at the cut.',
      { min: 0, max: 1, def: 0.5 }),
    p.oneOf('blend', 'How the light adds to the picture.',
      ['screen', 'plus-lighter'], 'screen'),
  ],
  check(pr, env) {
    return env.frames < 8 || env.frames > 14
      ? ['frames must be 8 to 14 for a flash or a leak'] : [];
  },
  apply(pr, t, env) {
    const { width: w, height: h } = env.canvas;
    const hold = t < pr.cut;
    const a = lightAt(t, pr.cut) * pr.peak;
    // The pictures change places on the peak frame: a step, hidden.
    const out = { style: { opacity: hold ? 1 : 0 } };
    const inn = { style: { opacity: hold ? 0 : 1 } };
    if (a < 0.002) return { out, in: inn };
    const sweep = fx((pr.x + (t - pr.cut) * 0.9) * w);
    const bg = pr.look === 'flash'
      ? `radial-gradient(ellipse at 50% 45%, ${pr.color}, `
        + `${pr.color} 35%, transparent ${fx(h * 0.9)}px)`
      : `linear-gradient(100deg, transparent ${fx(sweep - w * 0.18)}px, `
        + `#fff4dc ${fx(sweep)}px, transparent ${fx(sweep + w * 0.18)}px), `
        + `linear-gradient(100deg, transparent ${fx(sweep - w * 0.7)}px, `
        + `${pr.color} ${fx(sweep)}px, transparent `
        + `${fx(sweep + w * 0.7)}px)`;
    return { out, in: inn, over: [{ key: 'light', tag: 'div' as const,
      style: { position: 'absolute', left: 0, top: 0, width: w,
        height: h, opacity: fx(a), mixBlendMode: pr.blend,
        background: bg } }] };
  },
});
