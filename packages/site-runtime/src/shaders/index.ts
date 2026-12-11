// The shader library: specs, the mounting helpers and the post set-ups.
import { chromatic, lens } from "./distortion";
import { dissolve, wipe } from "./reveal-masks";
import { flowField } from "./flow-field";
import { fluidGradient } from "./fluid-gradient";
import { grain, halftone } from "./film";
import { holographic, iridescent } from "./iridescent";
import { ripple } from "./ripple";
import type { ShaderSpec } from "./types";

export const SHADERS: readonly ShaderSpec<string>[] = [
  flowField, fluidGradient, chromatic, lens, grain, halftone, iridescent,
  holographic, dissolve, wipe, ripple,
] as readonly ShaderSpec<string>[];

export const shaderById = (id: string): ShaderSpec<string> | undefined =>
  SHADERS.find((s) => s.id === id);

export {
  chromatic, dissolve, flowField, fluidGradient, grain, halftone,
  holographic, iridescent, lens, ripple, wipe,
};
export * from "./types";
export { buildFragment, VERTEX_MATERIAL, VERTEX_PASS } from "./glsl";
export { fallbackCss, fallbackSvg, tierFor } from "./fallback";
export { mountPass, type PassHandle, type PassState } from "./pass";
export { materialSource, type MaterialSource } from "./material";
export { buildPost, planPost, type Post, type PostPlan, type PostWant }
  from "./post";
