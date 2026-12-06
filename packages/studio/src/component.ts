// A component: metadata beside code. Pure function of props and frame.
import type { Ctx, StudioNode, Canvas, Safe } from './node';
import type { Band } from './scrim';
import {
  type PropSpec, type Lang, propsSchema, withDefaults,
} from './props';

export interface Example {
  /** First and last frame of the clip in the worked example. */
  from: number;
  to: number;
  props: Record<string, unknown>;
}

export interface ComponentMeta {
  id: string;
  family: string;
  purpose: string;
  /** What it must not be used for. */
  notFor: string;
  languages: readonly Lang[];
  example: Example;
}

export interface Analysis {
  source: string;
  /** Vertical band of the canvas, as fractions 0..1, to measure. */
  y0: number;
  y1: number;
  /** Focus of the cover crop, 0..1 (default centre). */
  fx?: number;
  fy?: number;
}

export interface CheckEnv {
  fps: number;
  canvas: Canvas;
  safe: Safe;
  clipFrames: number;
}

export interface ComponentDef<P = Record<string, unknown>> {
  meta: ComponentMeta;
  props: readonly PropSpec[];
  render: (props: P, ctx: Ctx) => StudioNode[];
  /** Region of a source the renderer must measure before rendering. */
  analyse?: (props: P) => Analysis | null;
  /** Vertical band the clip's text occupies (canvas fractions), used to
   * measure the picture behind it and to keep clips clear of each other. */
  band?: (props: P, env: { canvas: Canvas; safe: Safe }) => Band | null;
  /** Extra refusals a writer can act on (reasons as sentences). */
  check?: (props: P, env: CheckEnv) => string[];
}

export function defineComponent<P>(def: ComponentDef<P>): ComponentDef {
  return def as unknown as ComponentDef;
}

export function schemaOf(def: ComponentDef): ReturnType<typeof propsSchema> {
  return propsSchema(def.props);
}

export function resolveProps(
  def: ComponentDef, given: Record<string, unknown>,
): Record<string, unknown> {
  return withDefaults(def.props, given);
}
