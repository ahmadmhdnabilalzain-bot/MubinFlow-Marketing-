// The shader look catalogue a maker asks (LIB-11): named looks by shader
// family and mood. Same shape as the element catalogue of ui-library.
import { MARKETING_SHADER_LOOKS } from "./named-looks";
import { marketingShaderById } from "./shaders";
import { marketingLookKey } from "./looks/schema";
import { SPECS_A } from "./looks/shader-a";
import { rowA, techniqueA } from "./looks/shader-a-spec";

export type Mood = "calm" | "bold" | "editorial" | "playful" | "quiet"
  | "precise";
export type LookCatalogueEntry = { id: string; unit: string; family: string;
  name: string; summary: string; mood: Mood[]; tune: string[] };

const BY_FAMILY: Record<string, Mood[]> = { particles: ["quiet", "calm"],
  lines: ["precise", "editorial"], ripples: ["calm", "quiet"],
  waves: ["calm", "playful"] };

const NAMED: LookCatalogueEntry[] =
  MARKETING_SHADER_LOOKS.map((l) => {
    const d = marketingShaderById(l.shader);
    return { id: `look.${l.id}`, unit: "shader-library", family: d.family,
      name: l.name, summary: d.about, mood: BY_FAMILY[d.family] ?? ["calm"],
      tune: ["speed", "scale", "intensity", d.extra.key] };
  });

// lane shader-a: full designs, each with when to place it and when not
const DESIGNS_A: LookCatalogueEntry[] = SPECS_A.map((s) => ({
  id: `look.${s.id}`, unit: "shader-library", family: s.family,
  name: s.name, mood: s.mood,
  summary: `${s.about} Use: ${s.use} Not: ${s.avoid} `
    + "Words: wider than tall, on the chosen text side; else at the top.",
  tune: [...rowA(s).ranges.map((r) => marketingLookKey(
    techniqueA(s).labels[r.slot]!)), "speed", "textSide",
    "colour0", "colour1", "colour2", "colour3"] }));

export const LOOK_CATALOGUE: LookCatalogueEntry[] =
  [...NAMED, ...DESIGNS_A];

export const lookFamilies = (): string[] =>
  [...new Set(LOOK_CATALOGUE.map((e) => e.family))].sort();

/** Entries by family and mood; either may be left out. */
export function pickLooks(q: { family?: string; mood?: Mood } = {}):
  LookCatalogueEntry[] {
  return LOOK_CATALOGUE.filter((e) => (!q.family || e.family === q.family)
    && (!q.mood || e.mood.includes(q.mood)));
}
