import { defineJoin } from '../../join';
import { ease } from '../../easing';
import { p } from '../../props';

interface Props {
  ease: 'linear' | 'standard' | 'sineInOut' | 'decelerate' | 'accelerate';
}

/** Share of the incoming clip shown at progress t: the eased fade. */
export const dissolveMix = (pr: Props, t: number): number =>
  ease(pr.ease, t);

export const dissolve = defineJoin<Props>({
  meta: {
    id: 'dissolve',
    family: 'joins',
    purpose: 'An eased cross-fade from one clip to the next: the quiet '
      + 'join for a change of scene or of thought, with no motion of '
      + 'its own.',
    notFor: 'A change that should feel like a cut with energy, or two '
      + 'clips of text that must not overlap on screen (they would '
      + 'show on top of each other halfway).',
    example: { at: 60, frames: 12, props: { ease: 'sineInOut' } },
  },
  props: [
    p.oneOf('ease', 'Curve of the fade.', ['linear', 'standard',
      'sineInOut', 'decelerate', 'accelerate'], 'sineInOut'),
  ],
  apply(pr, t) {
    const k = dissolveMix(pr, t);
    return { out: { style: { opacity: 1 - k } },
      in: { style: { opacity: k } } };
  },
});
