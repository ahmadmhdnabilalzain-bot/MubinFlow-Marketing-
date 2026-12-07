import { defineMove } from '../../camera';
import { lerp, p } from './kit';
import {
  CURVE_NAMES, curveAt, zoomToCover, type CurveName,
} from './cover';

interface Props {
  push: number;
  truck: number;
  curve: CurveName;
  nearest: number;
}

/** Track depths for the four planes of a layered shot: the camera
 * moves a plane by 1 / depth, so the foreground travels furthest. */
export const PLANE_DEPTHS = { foreground: 0.7, hero: 1, mid: 1.6,
  far: 3.3 } as const;

/** Camera at eased progress k: a push of `push` per cent and a truck
 * of `truck` pixels (at depth 1) spread evenly about the centre, with
 * the covering zoom worked for the nearest plane. */
export function parallaxAt(
  pr: Props, k: number, w: number, h: number,
): { x: number; zoom: number } {
  const half = pr.truck / 2;
  const cover = zoomToCover(pr.nearest, 0, Math.abs(half), 0, w, h);
  return { x: lerp(-half, half, k),
    zoom: cover * (1 + (pr.push / 100) * k) };
}

export const parallax = defineMove<Props>({
  meta: {
    id: 'parallax',
    family: 'camera',
    purpose: 'A slow push with a sideways truck for a layered shot. '
      + 'Each track is moved by its own depth, so the foreground '
      + 'travels furthest, the hero less, the ground least: the '
      + 'planes slide against each other and the picture gains depth. '
      + 'Depths to use: foreground 0.7, hero 1, mid 1.6, far 3.3 '
      + '(PLANE_DEPTHS). The covering zoom is worked for the nearest '
      + 'plane so no plate shows its edge.',
    notFor: 'A single flat picture with no planes (use shot); planes '
      + 'that overlap with hard cut-out edges and no gap fill; a hero '
      + 'plane placed farther than the ground (the hero must never '
      + 'move less than the ground).',
    example: { from: 0, to: 149, props: { push: 6, truck: 36,
      curve: 'ease-in-out', nearest: 0.7 } },
  },
  props: [
    p.num('push', 'Per cent of scale gained by the end, at depth 1.',
      { min: 0, max: 8, def: 5 }),
    p.num('truck', 'Pixels the camera trucks right over the move, at '
      + 'depth 1; negative trucks left. Study range 0 to 40.',
    { min: -80, max: 80, def: 30 }),
    p.oneOf('curve', 'Curve of the move.', CURVE_NAMES, 'ease-in-out'),
    p.num('nearest', 'The smallest depth of any plane; the covering '
      + 'zoom is worked for it.', { min: 0.25, max: 20, def: 0.7 }),
  ],
  at(pr, t, env) {
    const s = parallaxAt(pr, curveAt(pr.curve, t), env.canvas.width,
      env.canvas.height);
    return { x: s.x, zoom: s.zoom };
  },
  check(pr, env) {
    const out: string[] = [];
    if (env.frames < 60) {
      out.push(`a ${env.frames}-frame parallax is too quick to read as `
        + 'depth: give it 60 frames or more');
    }
    return out;
  },
});
