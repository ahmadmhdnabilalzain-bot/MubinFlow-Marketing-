// A join: a transition between two clips over a window of frames.
// Pure function of its properties and a progress that may be
// fractional (motion blur samples between frames).
import type { Canvas, Safe, StudioNode } from './node';
import type { BoxEffect } from './box';
import { type PropSpec, type Lang, propsSchema, withDefaults } from './props';

export interface JoinExample {
  /** First frame of the window and its length, in the worked example. */
  at: number;
  frames: number;
  props: Record<string, unknown>;
}

export interface JoinMeta {
  id: string;
  family: string;
  purpose: string;
  /** What it must not be used for. */
  notFor: string;
  example: JoinExample;
}

export interface JoinEnv {
  fps: number;
  canvas: Canvas;
  safe: Safe;
  /** Frames of the window, `frames` of the join. */
  frames: number;
  languages?: readonly Lang[];
}

export interface JoinResult {
  /** The box effect on the clip that leaves. */
  out: BoxEffect;
  /** The box effect on the clip that arrives. */
  in: BoxEffect;
  /** Nodes drawn above both clips for the window (a flash, a matte). */
  over?: StudioNode[];
}

export interface JoinDef<P = Record<string, unknown>> {
  meta: JoinMeta;
  props: readonly PropSpec[];
  /** `progress` runs 0 to 1 across the window, and may be fractional. */
  apply: (props: P, progress: number, env: JoinEnv) => JoinResult;
  /** Extra refusals a writer can act on (reasons as sentences). */
  check?: (props: P, env: JoinEnv) => string[];
}

export function defineJoin<P>(def: JoinDef<P>): JoinDef {
  return def as unknown as JoinDef;
}

export const joinSchemaOf = (def: JoinDef): ReturnType<typeof propsSchema> =>
  propsSchema(def.props);

export const resolveJoinProps = (
  def: JoinDef, given: Record<string, unknown>,
): Record<string, unknown> => withDefaults(def.props, given);
