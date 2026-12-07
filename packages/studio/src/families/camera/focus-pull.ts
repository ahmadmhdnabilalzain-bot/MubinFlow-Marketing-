import { defineMove } from '../../camera';
import { lerp, p } from './kit';
import { IN_OUT } from './cover';
import { bezier } from '../../core';

interface Props {
  from: number;
  to: number;
  aperture: number;
  pull: number;
  hold: number;
  nearest: number;
  farthest: number;
}

const MAX_BLUR = 30;

/** The sharp depth at frame f of the window: held at `from` for
 * `hold` frames, pulled over `pull` frames, held at `to`. Interpolated
 * in 1 / depth, which is how the blur is measured, so the blur of a
 * plane changes evenly through the pull. */
export function focusAt(pr: Props, f: number): number {
  const k = bezier(IN_OUT, (f - pr.hold) / pr.pull);
  return 1 / lerp(1 / pr.from, 1 / pr.to, k);
}

/** Pixels of blur of a plane at `depth` when `focus` is sharp. */
export const blurOf = (aperture: number, depth: number, focus: number)
  : number => aperture * Math.abs(1 / depth - 1 / focus);

export const focusPull = defineMove<Props>({
  meta: {
    id: 'focus-pull',
    family: 'camera',
    purpose: 'A rack focus: one plane sharp, the others softly blurred '
      + 'by their distance from it, and focus moves from one plane to '
      + 'another in a short pull, holding before and after. The blur '
      + 'is by depth (a plane twice as far from the focus is twice as '
      + 'soft), not one flat blur. Does not move the picture.',
    notFor: 'Blur on text the viewer must read (keep type on a fixed '
      + 'track, which is never blurred); a focus pull with no change '
      + 'of subject; a single flat plane (there is no depth to blur).',
    example: { from: 0, to: 89, props: { from: 3, to: 1, aperture: 12,
      pull: 18, hold: 20, nearest: 1, farthest: 3 } },
  },
  props: [
    p.num('from', 'Depth sharp at the start (the depth of a track).',
      { min: 0.25, max: 20, def: 3 }),
    p.num('to', 'Depth sharp at the end.', { min: 0.25, max: 20, def: 1 }),
    p.num('aperture', 'Pixels of blur for each unit of the distance '
      + '|1/depth - 1/focus| (60 at most; 30 px is the most any plane '
      + 'may blur at 1080 wide).', { min: 1, max: 60, def: 12 }),
    p.int('pull', 'Frames the pull takes, 12 to 24.',
      { min: 12, max: 24, def: 18 }),
    p.int('hold', 'Frames held on the first plane before the pull.',
      { min: 0, max: 120, def: 15 }),
    p.num('nearest', 'The smallest depth of any track; the blur limit '
      + 'is measured for it.', { min: 0.25, max: 20, def: 1 }),
    p.num('farthest', 'The largest depth of any track.',
      { min: 0.25, max: 20, def: 3 }),
  ],
  at(pr, t, env) {
    const f = t * (env.frames - 1);
    return { focus: focusAt(pr, f), aperture: pr.aperture };
  },
  check(pr, env) {
    const out: string[] = [];
    const after = env.frames - 1 - pr.hold - pr.pull;
    if (after < 15) {
      out.push(`the pull ends ${after} frames before the window does; `
        + 'hold at least 15 frames on the new plane: lengthen the '
        + 'window or shorten "hold"');
    }
    if (pr.from === pr.to) out.push('"from" and "to" are the same '
      + 'depth, so there is nothing to pull');
    const worst = Math.max(...[pr.nearest, pr.farthest].flatMap((d) =>
      [pr.from, pr.to].map((f) => blurOf(pr.aperture, d, f))));
    if (worst > MAX_BLUR) {
      out.push(`a plane would blur by ${worst.toFixed(0)} px, over the `
        + `${MAX_BLUR} px limit: lower "aperture"`);
    }
    return out;
  },
});
