import { defineMove } from '../../camera';
import { ease, lerp, progress } from '../../easing';
import { p } from '../../props';

interface Props {
  zoom: number;
  dx: number;
  dy: number;
  travel: number;
  ease: 'linear' | 'standard' | 'sineInOut' | 'decelerate' | 'expoOut';
  focus?: number;
  aperture: number;
}

export const push = defineMove<Props>({
  meta: {
    id: 'push',
    family: 'camera',
    purpose: 'A slow push in (or out) with an optional drift, from the '
      + 'camera at rest to the end state on a curve, then held. Tracks '
      + 'at different depths move by different amounts, which gives '
      + 'parallax; set focus and aperture for depth of field.',
    notFor: 'A fast whip or a shake (a move is smooth by design), or '
      + 'text that must stay put (put it on a fixed track).',
    example: { from: 0, to: 119, props: { zoom: 1.2, dx: 60, dy: 0,
      travel: 0.8, ease: 'sineInOut', focus: 1, aperture: 6 } },
  },
  props: [
    p.num('zoom', 'Zoom reached at the end; 1 is none, below 1 pulls '
      + 'out.', { min: 0.5, max: 3, def: 1.15 }),
    p.num('dx', 'Pixels the camera drifts right at depth 1 by the end.',
      { min: -2000, max: 2000, def: 0 }),
    p.num('dy', 'Pixels the camera drifts down at depth 1 by the end.',
      { min: -2000, max: 2000, def: 0 }),
    p.num('travel', 'Share of the window the move takes; it holds the '
      + 'end state after.', { min: 0.05, max: 1, def: 1 }),
    p.oneOf('ease', 'Curve of the move.', ['linear', 'standard',
      'sineInOut', 'decelerate', 'expoOut'], 'sineInOut'),
    p.num('focus', 'Depth that is sharp; leave out for no blur by depth.',
      { min: 0.25, max: 20, optional: true }),
    p.num('aperture', 'Pixels of blur per unit of the distance of a '
      + 'track from the focus (|1/depth - 1/focus|).',
    { min: 0, max: 60, def: 0 }),
  ],
  at(pr, t) {
    const k = ease(pr.ease, progress(t, 0, pr.travel));
    return { zoom: lerp(1, pr.zoom, k), x: pr.dx * k, y: pr.dy * k,
      ...(pr.focus !== undefined ? { focus: pr.focus,
        aperture: pr.aperture } : {}) };
  },
});
