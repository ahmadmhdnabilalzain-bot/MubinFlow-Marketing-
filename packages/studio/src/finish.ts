// A finish step: a pure function on the finished picture, in Node,
// in linear light. Runs after the blur average and the downscale and
// before encoding: the same numbers on every machine.
import type { Canvas } from './node';
import { type PropSpec, propsSchema, withDefaults } from './props';

/** RGBA, linear light, 0 to 1, row by row from the top left. */
export interface FinishImage {
  width: number;
  height: number;
  data: Float32Array;
}

export interface FinishExample {
  from?: number;
  to?: number;
  props: Record<string, unknown>;
}

export interface FinishMeta {
  id: string;
  family: string;
  purpose: string;
  /** What it must not be used for. */
  notFor: string;
  example: FinishExample;
}

export interface FinishEnv {
  /** The output frame number (a whole number). */
  frame: number;
  canvas: Canvas;
  fps: number;
  /** Derived from the step's id: the same on every frame and machine. */
  seed: number;
}

export interface FinishDef<P = Record<string, unknown>> {
  meta: FinishMeta;
  props: readonly PropSpec[];
  /** May change `image` in place and return it; keeps no state. */
  apply: (image: FinishImage, props: P, env: FinishEnv) => FinishImage;
  /** Extra refusals a writer can act on (reasons as sentences). */
  check?: (props: P, env: Omit<FinishEnv, 'frame' | 'seed'>) => string[];
}

export function defineFinish<P>(def: FinishDef<P>): FinishDef {
  return def as unknown as FinishDef;
}

export const finishSchemaOf = (
  def: FinishDef,
): ReturnType<typeof propsSchema> => propsSchema(def.props);

export const resolveFinishProps = (
  def: FinishDef, given: Record<string, unknown>,
): Record<string, unknown> => withDefaults(def.props, given);

/** A small stable number from text (FNV-1a), for seeds. */
export function seedOf(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  }
  return h >>> 0;
}
