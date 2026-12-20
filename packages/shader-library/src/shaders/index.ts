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

export const MARKETING_SHADERS: readonly MarketingShaderDef[] = [
  ...SKY_SHADERS, ...AURORA_SHADERS, ...WATER_SHADERS,
  ...FABRIC_SHADERS, ...VORTEX_SHADERS, ...LIGHT_SHADERS,
  ...PATTERN_SHADERS, ...SOLID_SHADERS, ...LIQUID_SHADERS];

export const marketingShaderById = (id: string): MarketingShaderDef => {
  const d = MARKETING_SHADERS.find((s) => s.id === id);
  if (!d) throw new Error(`no such shader: ${id}`);
  return d;
};
