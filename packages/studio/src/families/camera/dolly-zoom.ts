import { defineMove } from '../../camera';
import { lerp, p } from './kit';
import { CURVE_NAMES, curveAt, type CurveName } from './cover';

interface Props {
  ratio: number;
  plane: number;
  curve: CurveName;
  bleed: number;
}

/**
 * Camera zoom of a dolly zoom at distance ratio r = D / D0 (the camera
 * now at r times its first distance from the subject, the lens
 * re-zoomed so the subject keeps its size). A plane at depth d (d
 * times as far as the subject) is drawn at r d / (r + d - 1) of its
 * first size; the studio camera scales a plane by 1 + (zoom - 1) / d,
 * so the zoom that gives that scale for this plane is
 * 1 + d (r - 1)(d - 1) / (r + d - 1). Exact for the plane named, an
 * approximation for planes at other depths.
 */
export function dollyZoom(r: number, d: number): number {
  return 1 + (d * (r - 1) * (d - 1)) / (r + d - 1);
}

/** Scale of the plane at distance ratio r. */
export const planeScale = (r: number, d: number): number =>
  (r * d) / (r + d - 1);

export const dollyZoomMove = defineMove<Props>({
  meta: {
    id: 'dolly-zoom',
    family: 'camera',
    purpose: 'The dolly zoom: the subject holds its size while the '
      + 'world behind it swells (the camera backs away and the lens '
      + 'zooms in) or collapses. Built for a layered shot: put the '
      + 'subject on a fixed track, which the camera never moves, and '
      + 'the backdrop on a track of depth "plane"; the backdrop is '
      + 'moved by the exact dolly-zoom law for that depth.',
    notFor: 'A subject on a moved track (it would not hold its size); '
      + 'a single flat picture with no subject plane; a calm brand '
      + '(it is a beat of unease or reveal, once in a piece); more '
      + 'than one backdrop depth where the look must be exact.',
    example: { from: 0, to: 59, props: { ratio: 1.6, plane: 2,
      curve: 'ease-in-out', bleed: 1 } },
  },
  props: [
    p.num('ratio', 'Final camera distance over the first: above 1 the '
      + 'backdrop swells, below 1 it collapses.',
    { min: 0.6, max: 1.6, def: 1.4 }),
    p.num('plane', 'Depth of the backdrop track, in subject distances '
      + '(the subject is at 1).', { min: 1.2, max: 8, def: 2 }),
    p.oneOf('curve', 'Curve of the move.', CURVE_NAMES, 'ease-in-out'),
    p.num('bleed', 'How much larger than the frame the backdrop is '
      + 'drawn; needed only when ratio is below 1.',
    { min: 1, max: 1.6, def: 1 }),
  ],
  at(pr, t) {
    const r = lerp(1, pr.ratio, curveAt(pr.curve, t));
    return { zoom: dollyZoom(r, pr.plane) };
  },
  check(pr, env) {
    const out: string[] = [];
    const least = planeScale(pr.ratio, pr.plane);
    if (env.frames < 30 || env.frames > 120) {
      out.push(`a dolly zoom of ${env.frames} frames is out of the `
        + 'range 30 to 120: shorter is a jolt, longer loses the beat');
    }
    if (least * pr.bleed < 1) {
      out.push(`with ratio ${pr.ratio} the backdrop shrinks to `
        + `${least.toFixed(2)} of its size and shows its edge: draw it `
        + `larger and set "bleed" to at least ${(1 / least).toFixed(2)}`);
    }
    return out;
  },
});
