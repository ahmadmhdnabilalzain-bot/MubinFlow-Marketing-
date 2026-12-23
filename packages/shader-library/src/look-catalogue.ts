// The shader look catalogue a maker asks (LIB-11): every look the
// library holds, ranked against the ask. Same shape as the element
// catalogue of ui-library.
import { MARKETING_SHADER_LOOKS } from "./named-looks";
import { marketingShaderById } from "./shaders";
import { DESIGN_ENTRIES, EDITOR_ENTRIES } from "./look-entries";
import { rankLooks, type LookFacts, type Rankable } from "./look-rank";

export type Mood = "calm" | "bold" | "editorial" | "playful" | "quiet"
  | "precise";
export type LookCatalogueEntry = Rankable & { unit: string; family: string;
  mood: Mood[]; tune: string[] };

const BY_FAMILY: Record<string, Mood[]> = { particles: ["quiet", "calm"],
  lines: ["precise", "editorial"], ripples: ["calm", "quiet"],
  waves: ["calm", "playful"] };

const NAMED: LookCatalogueEntry[] =
  MARKETING_SHADER_LOOKS.map((l) => {
    const d = marketingShaderById(l.shader);
    const mood = BY_FAMILY[d.family] ?? ["calm"];
    return { id: `look.${l.id}`, unit: "shader-library", family: d.family,
      name: l.name, mood, use: d.about, avoid: "", sided: false,
      tone: "dark", motion: mood.includes("playful") ? "moving" : "still",
      summary: `${d.about} Place: block shader-${d.family}, look `
        + `"${l.id}".`,
      tune: ["speed", "scale", "intensity", d.extra.key] };
  });

export const LOOK_CATALOGUE: LookCatalogueEntry[] =
  [...NAMED, ...DESIGN_ENTRIES, ...EDITOR_ENTRIES];

export const lookFamilies = (): string[] =>
  [...new Set(LOOK_CATALOGUE.map((e) => e.family))].sort();

/** Entries by family and mood (either may be left out), all of them,
 * best first for the order's facts. */
export function pickLooks(q: { family?: string; mood?: Mood }
  & LookFacts = {}): LookCatalogueEntry[] {
  return rankLooks(LOOK_CATALOGUE.filter((e) =>
    (!q.family || e.family === q.family)
    && (!q.mood || e.mood.includes(q.mood))), q);
}
