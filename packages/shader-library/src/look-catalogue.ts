// The shader look catalogue a maker asks (LIB-11): named looks by shader
// family and mood. Same shape as the element catalogue of ui-library.
import { MARKETING_SHADER_LOOKS } from "./named-looks";
import { marketingShaderById } from "./shaders";

export type Mood = "calm" | "bold" | "editorial" | "playful" | "quiet"
  | "precise";
export type LookCatalogueEntry = { id: string; unit: string; family: string;
  name: string; summary: string; mood: Mood[]; tune: string[] };

const BY_FAMILY: Record<string, Mood[]> = { particles: ["quiet", "calm"],
  lines: ["precise", "editorial"], ripples: ["calm", "quiet"],
  waves: ["calm", "playful"] };

export const LOOK_CATALOGUE: LookCatalogueEntry[] =
  MARKETING_SHADER_LOOKS.map((l) => {
    const d = marketingShaderById(l.shader);
    return { id: `look.${l.id}`, unit: "shader-library", family: d.family,
      name: l.name, summary: d.about, mood: BY_FAMILY[d.family] ?? ["calm"],
      tune: ["speed", "scale", "intensity", d.extra.key] };
  });

export const lookFamilies = (): string[] =>
  [...new Set(LOOK_CATALOGUE.map((e) => e.family))].sort();

/** Entries by family and mood; either may be left out. */
export function pickLooks(q: { family?: string; mood?: Mood } = {}):
  LookCatalogueEntry[] {
  return LOOK_CATALOGUE.filter((e) => (!q.family || e.family === q.family)
    && (!q.mood || e.mood.includes(q.mood)));
}
