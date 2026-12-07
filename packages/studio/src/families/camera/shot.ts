import { defineMove } from '../../camera';
import { lerp, p } from './kit';
import {
  CURVE_NAMES, curveAt, peakSlope, zoomToCover, type CurveName,
} from './cover';

const MOVES = ['push', 'pull', 'truck-left', 'truck-right',
  'pedestal-up', 'pedestal-down', 'roll-left', 'roll-right'] as const;
type Name = typeof MOVES[number];

interface Props {
  move: Name;
  amount: number;
  curve: CurveName;
  nearest: number;
}

const MAX_SCALE_PER_SECOND = 20;
const MAX_STEP_OF_WIDTH = 4;
const MAX_ROLL = 2;
const MIN_FRAMES = 45;

/** Signed travel in pixels (or degrees for a roll) at full amount. */
const travel = (pr: Props, w: number): number =>
  pr.move.startsWith('roll') ? pr.amount : (pr.amount / 100) * w;
const sign = (m: Name): number =>
  m.endsWith('left') || m.endsWith('up') ? -1 : 1;

/** The camera of a named move at eased progress k (0 to 1). */
export function shotAt(
  pr: Props, k: number, w: number, h: number,
): { x: number; y: number; roll: number; zoom: number } {
  const s = 1 + pr.amount / 100;
  if (pr.move === 'push') return { x: 0, y: 0, roll: 0, zoom: lerp(1, s, k) };
  if (pr.move === 'pull') return { x: 0, y: 0, roll: 0, zoom: lerp(s, 1, k) };
  const half = (travel(pr, w) * sign(pr.move)) / 2;
  const at = lerp(-half, half, k);
  const roll = pr.move.startsWith('roll') ? at : 0;
  const x = pr.move.startsWith('truck') ? at : 0;
  const y = pr.move.startsWith('pedestal') ? at : 0;
  const worst = pr.move.startsWith('roll') ? Math.abs(half) : 0;
  const zoom = zoomToCover(pr.nearest, worst, Math.abs(half) * (x ? 1 : 0),
    Math.abs(half) * (y ? 1 : 0), w, h);
  return { x, y, roll, zoom };
}

export const shot = defineMove<Props>({
  meta: {
    id: 'shot',
    family: 'camera',
    purpose: 'One named camera move over a whole shot: push in, pull '
      + 'out, truck left or right, pedestal up or down, or a slight '
      + 'roll. Planes at other depths move by their own share, so a '
      + 'layered shot has parallax. Slow, ends at rest, and the zoom '
      + 'needed to keep the picture covering the frame is worked out '
      + 'for you (trucks, pedestals and rolls start already framed '
      + 'in). Give the move the window of the whole shot: outside its '
      + 'window the camera is neutral.',
    notFor: 'A fast whip or a shake (see handheld); a pan or tilt that '
      + 'moves every plane alike (the studio camera moves planes by '
      + 'depth, so a flat plate truck is the nearest); text that must '
      + 'stay put (put it on a fixed track); a push above 15 per cent.',
    example: { from: 0, to: 119, props: { move: 'push', amount: 6,
      curve: 'ease-out', nearest: 1 } },
  },
  props: [
    p.oneOf('move', 'The move: push in, pull out, truck, pedestal or '
      + 'roll, with its direction.', MOVES, 'push'),
    p.num('amount', 'Push and pull: per cent of scale. Truck and '
      + 'pedestal: per cent of the width travelled. Roll: degrees '
      + '(2 at most).', { min: 0.2, max: 15, def: 6 }),
    p.oneOf('curve', 'ease-out settles at rest; ease-in-out also '
      + 'starts gently.', CURVE_NAMES, 'ease-out'),
    p.num('nearest', 'The smallest depth of any track the camera moves; '
      + 'the covering zoom is worked for it.',
    { min: 0.25, max: 20, def: 1 }),
  ],
  at(pr, t, env) {
    const k = curveAt(pr.curve, t);
    const s = shotAt(pr, k, env.canvas.width, env.canvas.height);
    return { x: s.x, y: s.y, roll: s.roll, zoom: s.zoom };
  },
  check(pr, env) {
    const out: string[] = [];
    const seconds = (env.frames - 1) / env.fps;
    const rate = peakSlope(pr.curve) / Math.max(seconds, 1e-6);
    if (env.frames < MIN_FRAMES) {
      out.push(`a ${env.frames}-frame shot is too short for a camera `
        + `move: it reads as a jolt; give it ${MIN_FRAMES} frames or more`);
    }
    if (/^(push|pull)$/.test(pr.move) && pr.amount * rate
      > MAX_SCALE_PER_SECOND) {
      out.push(`the ${pr.move} would change the scale by up to `
        + `${(pr.amount * rate).toFixed(1)} per cent a second; the limit `
        + `is ${MAX_SCALE_PER_SECOND}: lower "amount" or lengthen the `
        + 'window');
    }
    if (pr.move.startsWith('roll') && pr.amount > MAX_ROLL) {
      out.push(`"amount" ${pr.amount} degrees of roll is over `
        + `${MAX_ROLL}: a bigger roll reads as a tilted frame`);
    }
    const step = pr.amount * rate / env.fps;
    if (/^(truck|pedestal)/.test(pr.move) && step > MAX_STEP_OF_WIDTH) {
      out.push(`the ${pr.move} would step ${step.toFixed(1)} per cent of `
        + `the width in a frame; the limit is ${MAX_STEP_OF_WIDTH}`);
    }
    return out;
  },
});
