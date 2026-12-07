import { defineJoin } from '../../join';
import { ease, lerp } from '../../core';
import { p } from '../../props';
import { fx } from './kit';

interface Props {
  ax: number;
  ay: number;
  aw: number;
  ah: number;
  bx: number;
  by: number;
  bw: number;
  bh: number;
}

/** Where the matched box of the new picture is moved to on the cut:
 * scale s about the frame's top-left, then shift (tx, ty) in pixels,
 * so that its centre lies on the centre of the box in the old one. */
export function matchPose(pr: Props, w: number, h: number) {
  const s = Math.sqrt((pr.aw * pr.ah) / (pr.bw * pr.bh));
  const tx = (pr.ax + pr.aw / 2) * w - s * (pr.bx + pr.bw / 2) * w;
  const ty = (pr.ay + pr.ah / 2) * h - s * (pr.by + pr.bh / 2) * h;
  return { s, tx, ty };
}

/** True when the new picture, so placed, still fills the frame. */
export function fills(pr: Props, w: number, h: number): boolean {
  const { s, tx, ty } = matchPose(pr, w, h);
  return tx <= 0.5 && ty <= 0.5 && tx + s * w >= w - 0.5
    && ty + s * h >= h - 0.5;
}

export const shapeMatch = defineJoin<Props>({
  meta: {
    id: 'shape-match',
    family: 'joins',
    purpose: 'A match cut with an assist: a shape in the old picture '
      + '(a lid, a ring, a door, a screen) and a similar one in the '
      + 'new are lined up on the cut, so the cut is invisible, and '
      + 'the new picture then settles to its own place over the '
      + 'window, which hides the small mismatch. The cut falls on the '
      + 'second frame of the window.',
    notFor: 'Shapes that are not alike (a forced match is seen as '
      + 'one); a new picture that would not fill the frame once '
      + 'placed (the join refuses that); text on screen at the cut.',
    example: { at: 90, frames: 9, props: { ax: 0.3, ay: 0.3, aw: 0.3,
      ah: 0.2, bx: 0.35, by: 0.35, bw: 0.2, bh: 0.15 } },
  },
  props: [
    p.num('ax', 'Left of the shape in the old picture, as a share of '
      + 'the frame width.', { min: 0, max: 1 }),
    p.num('ay', 'Top of the shape in the old picture, as a share of '
      + 'the frame height.', { min: 0, max: 1 }),
    p.num('aw', 'Width of that shape, as a share of the frame width.',
      { min: 0.02, max: 1 }),
    p.num('ah', 'Height of that shape, as a share of the frame '
      + 'height.', { min: 0.02, max: 1 }),
    p.num('bx', 'Left of the shape in the new picture.',
      { min: 0, max: 1 }),
    p.num('by', 'Top of the shape in the new picture.',
      { min: 0, max: 1 }),
    p.num('bw', 'Width of the shape in the new picture.',
      { min: 0.02, max: 1 }),
    p.num('bh', 'Height of the shape in the new picture.',
      { min: 0.02, max: 1 }),
  ],
  check(pr, env) {
    const out: string[] = [];
    const { width: w, height: h } = env.canvas;
    const { s } = matchPose(pr, w, h);
    if (s < 0.5 || s > 2) {
      out.push('the two shapes differ in size by more than 2 to 1 '
        + `(scale ${fx(s)}): choose a better match`);
    } else if (!fills(pr, w, h)) {
      out.push('with the shapes lined up the new picture would not '
        + 'fill the frame; move the box in the new picture toward its '
        + 'centre or choose a larger one in the old');
    }
    return env.frames < 6 || env.frames > 14
      ? [...out, 'frames must be 6 to 14 for the settle'] : out;
  },
  apply(pr, t, env) {
    const { width: w, height: h } = env.canvas;
    const m = matchPose(pr, w, h);
    // The old picture shows on the first frame of the window (and
    // before it); the cut is the frame after, with the new picture
    // placed on the old one's shape, and then it settles.
    const first = 1 / Math.max(1, env.frames - 1);
    const cut = t > 0;
    const k = ease('standard', Math.max(0, (t - first) / (1 - first)));
    const transform = `translate(${fx(lerp(m.tx, 0, k))}px, `
      + `${fx(lerp(m.ty, 0, k))}px) scale(${fx(lerp(m.s, 1, k))})`;
    return { out: { style: { opacity: cut ? 0 : 1 } },
      in: { style: { opacity: cut ? 1 : 0, transform,
        transformOrigin: '0 0' } } };
  },
});
