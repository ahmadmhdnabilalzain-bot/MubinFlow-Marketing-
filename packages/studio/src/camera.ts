// A camera move: a state of the camera (position, zoom, roll, focus)
// as a function of progress across the move's own window. Clips on a
// track are moved by their track's depth: far tracks move less.
import type { Canvas, Safe } from './node';
import type { BoxEffect } from './box';
import { type PropSpec, propsSchema, withDefaults } from './props';

export interface CameraState {
  /** Pixels at depth 1; the picture shifts by -x / depth. */
  x: number;
  y: number;
  /** 1 is none; scale is 1 + (zoom - 1) / depth. */
  zoom: number;
  /** Degrees, about the canvas centre. */
  roll: number;
  /** The depth that is sharp. Unset leaves everything sharp. */
  focus?: number;
  /** Pixels of blur per unit of |1 / depth - 1 / focus|. */
  aperture?: number;
}

export const NEUTRAL: CameraState = { x: 0, y: 0, zoom: 1, roll: 0 };

export interface MoveExample {
  from: number;
  to: number;
  props: Record<string, unknown>;
}

export interface MoveMeta {
  id: string;
  family: string;
  purpose: string;
  /** What it must not be used for. */
  notFor: string;
  example: MoveExample;
}

export interface MoveEnv {
  fps: number;
  canvas: Canvas;
  safe: Safe;
  /** Frames of the move's window. */
  frames: number;
}

export interface MoveDef<P = Record<string, unknown>> {
  meta: MoveMeta;
  props: readonly PropSpec[];
  /** `progress` runs 0 to 1 across the window, and may be fractional. */
  at: (props: P, progress: number, env: MoveEnv) => Partial<CameraState>;
  /** Extra refusals a writer can act on (reasons as sentences). */
  check?: (props: P, env: MoveEnv) => string[];
}

export function defineMove<P>(def: MoveDef<P>): MoveDef {
  return def as unknown as MoveDef;
}

export const moveSchemaOf = (def: MoveDef): ReturnType<typeof propsSchema> =>
  propsSchema(def.props);

export const resolveMoveProps = (
  def: MoveDef, given: Record<string, unknown>,
): Record<string, unknown> => withDefaults(def.props, given);

/** Moves that overlap combine: x, y and roll add, zoom multiplies;
 * focus and aperture come from the last listed move that sets them. */
export function combineStates(
  list: readonly Partial<CameraState>[],
): CameraState {
  const s: CameraState = { ...NEUTRAL };
  for (const m of list) {
    s.x += m.x ?? 0;
    s.y += m.y ?? 0;
    s.roll += m.roll ?? 0;
    s.zoom *= m.zoom ?? 1;
    if (m.focus !== undefined) s.focus = m.focus;
    if (m.aperture !== undefined) s.aperture = m.aperture;
  }
  return s;
}

const fix = (n: number): number => Math.round(n * 1e4) / 1e4;

/** The box effect of a camera state on a track of the given depth.
 * About the canvas centre: shift by -x/d, -y/d, scale by
 * 1 + (zoom - 1)/d, roll, and a Gaussian blur of the radius
 * aperture * |1/d - 1/focus| (with the small overscan above). A fixed
 * track is never moved. */
export function cameraBox(
  s: CameraState, depth: number, fixed: boolean, width: number,
): BoxEffect | null {
  if (fixed) return null;
  const blur = (s.focus !== undefined && s.aperture)
    ? s.aperture * Math.abs(1 / depth - 1 / s.focus) : 0;
  // A blur draws in transparent pixels from outside the box and darkens
  // its edges: the box is overscanned by three radii a side to hide it.
  const over = blur > 0.05 ? (width + 6 * blur) / width : 1;
  const k = (1 + (s.zoom - 1) / depth) * over;
  const parts: string[] = [];
  if (s.roll !== 0) parts.push(`rotate(${fix(s.roll)}deg)`);
  if (k !== 1) parts.push(`scale(${fix(k)})`);
  if (s.x !== 0 || s.y !== 0) {
    parts.push(`translate(${fix(-s.x / depth)}px, ${fix(-s.y / depth)}px)`);
  }
  const box: BoxEffect = {};
  if (parts.length) box.style = { transform: parts.join(' ') };
  if (blur > 0.05) {
    box.filters = [{ name: 'feGaussianBlur',
      attrs: { stdDeviation: fix(blur) } }];
  }
  return box.style || box.filters ? box : null;
}
