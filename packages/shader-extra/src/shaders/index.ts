import type { ExtraShaderDef } from "../types";
import { METABALLS } from "./metaballs";
import { COLOUR_PANELS } from "./panels";
import { DOT_ORBIT } from "./orbit";
import { PULSING_BORDER } from "./border";
import { GEM_SMOKE } from "./smoke";

export const EXTRA_SHADERS: readonly ExtraShaderDef[] = [
  METABALLS, COLOUR_PANELS, DOT_ORBIT, PULSING_BORDER, GEM_SMOKE];

export const extraShaderById = (id: string): ExtraShaderDef => {
  const d = EXTRA_SHADERS.find((s) => s.id === id);
  if (!d) throw new Error(`no such extra shader: ${id}`);
  return d;
};
