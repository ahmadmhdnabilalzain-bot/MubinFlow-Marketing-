// Shared types for the shader library. A ShaderSpec is data: GLSL text,
// typed uniforms, a still form and a static fallback. Nothing here
// touches WebGL, so tests can prove each decision without a browser.
export type Vec = readonly number[];
export type UniformType = "float" | "vec2" | "vec3" | "vec4";
export type UniformValue = number | Vec | string;

export interface UniformDef {
  type: UniformType;
  value: Vec;
  min?: number;
  max?: number;
  note: string;
}

// The picture used when WebGL is missing, data is saved or the shader
// has not drawn yet. Stops are hex colours, angle is in degrees.
export interface Fallback { stops: readonly string[]; angle: number }

export type ShaderKind = "surface" | "filter" | "mask" | "material";

export interface ShaderSpec<K extends string = string> {
  id: string;
  title: string;
  kind: ShaderKind;
  uniforms: Record<K, UniformDef>;
  // GLSL that defines `vec4 shade(vec2 uv)`. See glsl.ts for what is
  // in scope: noise, source(), uTime, uRes, uPointer, vN, vV.
  glsl: string;
  pointer: boolean;
  stillTime: number;
  fallback: Fallback;
}

export const defineShader = <K extends string>(
  spec: ShaderSpec<K>): ShaderSpec<K> => spec;

export type ShaderTier = "full" | "phone";
export interface TierSettings {
  octaves: number;
  scale: number;
  maxPixels: number;
  fps: number;
}

export const TIERS: Record<ShaderTier, TierSettings> = {
  full: { octaves: 4, scale: 1, maxPixels: 2_500_000, fps: 60 },
  phone: { octaves: 2, scale: 0.75, maxPixels: 700_000, fps: 30 },
};

export const uniformName = (key: string): string =>
  "u" + key.charAt(0).toUpperCase() + key.slice(1);
