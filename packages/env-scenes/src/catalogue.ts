// The scene catalogue a maker asks (LIB-11): which worlds, lighting
// rigs and finishes exist, by family and mood. Same shape as the
// element catalogue of ui-library; a list of what the brief can draw
// on, never a page.
import { FAMILY_IDS, FINISH_IDS, RIG_IDS, type FamilyId, type FinishId,
  type RigId } from "./types";

export type Mood = "calm" | "bold" | "editorial" | "playful" | "quiet"
  | "precise";
export type CatalogueEntry = { id: string; unit: string; family: string;
  name: string; summary: string; mood: Mood[]; tune: string[] };

const WORLD_TUNE = ["time", "accent", "seed", "rig", "finish"];
const row = (family: string, id: string, name: string, summary: string,
  mood: Mood[], tune: string[]): CatalogueEntry => ({
  id: `${family}.${id}`, unit: "env-scenes", family, name, summary, mood,
  tune });

const WORLDS: Record<FamilyId, [string, Mood[]]> = {
  sky: ["Clouds and open sky the camera climbs through.",
    ["calm", "quiet"]],
  coast: ["A moving sea, a sand shelf and a buoy in the brand colour.",
    ["calm", "playful"]],
  terrain: ["Rocky desert ridges with a low valley to travel.",
    ["bold", "editorial"]],
  interior: ["A majlis-style room with an arch window and a lamp.",
    ["quiet", "editorial"]],
  abstract: ["Faceted shapes drifting in the brand colour.",
    ["bold", "playful"]],
  dunes: ["Wind-made sand ridges under a long sun.",
    ["calm", "editorial"]],
  skyline: ["An avenue of stepped towers on still water.",
    ["bold", "precise"]],
  studio: ["A seamless sweep with a plinth and one vessel.",
    ["precise", "quiet"]],
  arcade: ["A colonnade of pointed arches into the distance.",
    ["editorial", "calm"]],
  oasis: ["Palms round a still pool in the sand.", ["calm", "playful"]],
  creek: ["A creek of moored dhows between wind-tower houses.",
    ["editorial", "calm"]],
  fort: ["A sand-coloured fort: walls, round towers and a keep.",
    ["bold", "editorial"]],
  gallery: ["A white hall of plinths and framed panels.",
    ["quiet", "bold"]],
};
const RIG_ROWS: Record<RigId, [string, Mood[]]> = {
  daylight: ["The hour's own light, untouched.", ["calm", "precise"]],
  golden: ["Low amber sun with a warm rim.", ["calm", "editorial"]],
  overcast: ["An even grey sky, almost no shadow.", ["quiet", "precise"]],
  softbox: ["Soft key, fill and a cool rim.", ["precise", "quiet"]],
  moonlit: ["Stars, a pale key and a thin rim.", ["bold", "quiet"]],
  lamplit: ["One warm practical light in the dark.",
    ["editorial", "quiet"]],
};
const FINISH_ROWS: Record<FinishId, [string, Mood[]]> = {
  matte: ["Chalky clay, no shine.", ["quiet", "editorial"]],
  satin: ["A soft sheen with a light coat.", ["calm", "precise"]],
  gloss: ["Lacquer with sharp reflections.", ["bold", "precise"]],
  chrome: ["Polished metal that mirrors the room.", ["bold", "playful"]],
  frosted: ["Translucent frosted glass.", ["calm", "precise"]],
  brushed: ["Brushed metal, a soft stretched highlight.",
    ["editorial", "precise"]],
};

const title = (s: string) => s[0]!.toUpperCase() + s.slice(1);

/** Every world, rig and finish a maker may draw on. */
export const CATALOGUE: CatalogueEntry[] = [
  ...FAMILY_IDS.map((f) => row("world", f, title(f), WORLDS[f][0],
    WORLDS[f][1], WORLD_TUNE)),
  ...RIG_IDS.map((r) => row("lighting", r, title(r), RIG_ROWS[r][0],
    RIG_ROWS[r][1], ["family"])),
  ...FINISH_IDS.map((f) => row("finish", f, title(f), FINISH_ROWS[f][0],
    FINISH_ROWS[f][1], ["family", "accent"]))];

export const families = (): string[] =>
  [...new Set(CATALOGUE.map((e) => e.family))].sort();

/** Entries by family and mood; either may be left out. */
export function pick(q: { family?: string; mood?: Mood } = {}):
  CatalogueEntry[] {
  return CATALOGUE.filter((e) => (!q.family || e.family === q.family)
    && (!q.mood || e.mood.includes(q.mood)));
}
