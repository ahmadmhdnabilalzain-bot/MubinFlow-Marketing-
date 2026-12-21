// The six distortion effects, registered with the layer stack's one
// effect interface under the ids distort-<name>. Feedback and the
// light trail need the previous frame, which a stack effect never
// has, so they live in the feedback engine instead.
import { registerEffect, getEffect, type Effect, type ParamDef }
  from "@payroll/marketing-layer-stack";
import { FLOW, LIQUIFY, POLAR, SHATTER, STRETCH, SWIRL } from "./glsl";

const f = (key: string, d: number, min: number, max: number): ParamDef =>
  ({ key, kind: "float", default: d, min, max });
const centre: ParamDef = { key: "centre", kind: "vec2",
  default: [0.5, 0.5] };

export const DISTORT: readonly Effect[] = [
  { id: "distort-liquify", label: "Liquify", glsl: LIQUIFY,
    params: [f("amount", 0.03, 0, 0.2), f("scale", 3, 0.5, 12),
      f("speed", 0.6, -4, 4)] },
  { id: "distort-swirl", label: "Swirl", glsl: SWIRL,
    params: [centre, f("radius", 0.5, 0.05, 1.5),
      f("strength", 4, -12, 12)] },
  { id: "distort-polar", label: "Polar", glsl: POLAR,
    params: [centre, f("amount", 1, 0, 1), f("unwrap", 0, 0, 1)] },
  { id: "distort-stretch", label: "Stretch", glsl: STRETCH,
    params: [centre, f("angle", 0, -180, 180), f("amount", 2.5, -0.9, 8),
      f("width", 0.12, 0.02, 1)] },
  { id: "distort-flow", label: "Flow field", glsl: FLOW,
    params: [f("amount", 0.05, 0, 0.3), f("scale", 2, 0.5, 8),
      f("speed", 0.5, -4, 4), f("smear", 0.6, 0, 1)] },
  { id: "distort-shatter", label: "Shatter", glsl: SHATTER,
    params: [centre, f("cells", 9, 2, 40), f("amount", 0.5, 0, 1),
      f("spin", 0.5, 0, 1), f("shade", 0.35, 0, 1)] },
];

/** Registers the six effects once; safe to call again. */
export function registerDistort(): string[] {
  for (const e of DISTORT) if (!getEffect(e.id)) registerEffect(e);
  return DISTORT.map((e) => e.id);
}
