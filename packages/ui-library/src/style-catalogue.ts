// The style catalogue a maker asks (LIB-11): which style systems exist,
// by family and mood. Same shape as the element catalogue; a list of
// what the brief can draw on, never a page.
import { MARKETING_STYLE_SYSTEMS } from "./style-systems";
import type { KitMood } from "./elements/kit";

export type StyleCatalogueEntry = { id: string; unit: string;
  family: string; name: string; summary: string; mood: KitMood[];
  tune: string[] };

const MOOD: Record<string, KitMood> = { warm: "editorial",
  classic: "editorial", calm: "calm", minimal: "quiet", clean: "precise",
  trust: "precise", luxury: "editorial", dark: "bold", soft: "playful",
  personal: "playful", busy: "bold", practical: "precise", bold: "bold",
  modern: "bold", formal: "precise", fresh: "playful", friendly: "playful",
  technical: "precise" };

/** Every style system, one entry each; family is the first industry. */
export const MARKETING_STYLE_CATALOGUE: StyleCatalogueEntry[] =
  MARKETING_STYLE_SYSTEMS.map((s) => ({ id: `style.${s.id}`,
    unit: "ui-library", family: s.fits[0]!, name: s.name, summary: s.about,
    mood: [...new Set(s.mood.map((m) => MOOD[m] ?? "calm"))],
    tune: ["style"] }));

export const marketingStyleFamilies = (): string[] =>
  [...new Set(MARKETING_STYLE_CATALOGUE.map((e) => e.family))].sort();

/** Entries by family and mood; either may be left out. */
export function marketingPickStyles(q: { family?: string; mood?: KitMood }
  = {}): StyleCatalogueEntry[] {
  return MARKETING_STYLE_CATALOGUE.filter((e) => (!q.family
    || e.family === q.family) && (!q.mood || e.mood.includes(q.mood)));
}
