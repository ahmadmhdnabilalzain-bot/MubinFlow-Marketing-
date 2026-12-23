import type { MarketingShaderDef } from "../types";
import { SKY_SHADERS } from "./sky";
import { AURORA_SHADERS } from "./aurora";
import { WATER_SHADERS } from "./water";
import { FABRIC_SHADERS } from "./fabric";
import { VORTEX_SHADERS } from "./vortex";
import { LIGHT_SHADERS } from "./light";
import { PATTERN_SHADERS } from "./pattern";
import { SOLID_SHADERS } from "./solid";
import { LIQUID_SHADERS } from "./liquid";
import { PARTICLE_SHADERS } from "./particles";
import { LINE_SHADERS } from "./lines";
import { RIPPLE_SHADERS } from "./ripples";
import { WAVE_SHADERS } from "./waves";

export const MARKETING_SHADERS: readonly MarketingShaderDef[] = [
  ...SKY_SHADERS, ...AURORA_SHADERS, ...WATER_SHADERS,
  ...FABRIC_SHADERS, ...VORTEX_SHADERS, ...LIGHT_SHADERS,
  ...PATTERN_SHADERS, ...SOLID_SHADERS, ...LIQUID_SHADERS,
  ...PARTICLE_SHADERS, ...LINE_SHADERS, ...RIPPLE_SHADERS,
  ...WAVE_SHADERS];

export const marketingShaderById = (id: string): MarketingShaderDef => {
  const d = MARKETING_SHADERS.find((s) => s.id === id);
  if (!d) throw new Error(`no such shader: ${id}`);
  return d;
};
