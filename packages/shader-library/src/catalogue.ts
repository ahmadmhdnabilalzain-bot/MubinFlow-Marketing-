// The catalogue of the library: one row per shader, for the editor and
// the catalogue unit. Cover and loop files are named by id.
import { MARKETING_SHADERS } from "./shaders";
import { marketingShaderSchema } from "./schema";
import { LOOP_SECONDS } from "./glsl";

export type MarketingShaderRow = {
  id: string; name: string; family: string; about: string;
  stack: "React + TypeScript + WebGL2"; licence: "CC0-1.0";
  loopSeconds: number; cover: string; loop: string;
  settings: string[];
};

export const marketingShaderCatalogue = (): MarketingShaderRow[] =>
  MARKETING_SHADERS.map((d) => ({
    id: d.id, name: d.name, family: d.family, about: d.about,
    stack: "React + TypeScript + WebGL2", licence: "CC0-1.0",
    loopSeconds: LOOP_SECONDS,
    cover: `lab/w-shader-library/covers/${d.id}.webp`,
    loop: `${d.id}-loop.mp4`,
    settings: marketingShaderSchema(d).controls.map((c) => c.key) }));
