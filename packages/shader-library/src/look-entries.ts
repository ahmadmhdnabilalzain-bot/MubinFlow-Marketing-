// The entries of the editor's looks and of lane shader-a's designs, each
// with how a maker places it: the shader-extra block and its design id.
import looksJson from "./looks/looks.json";
import { marketingLookSchema, marketingLookKey } from "./looks/schema";
import { marketingTechniqueById } from "./looks/techniques";
import { SPECS_A } from "./looks/shader-a";
import { rowA, techniqueA, type SpecA } from "./looks/shader-a-spec";
import type { MarketingLookRow } from "./looks/types";
import type { LookCatalogueEntry, Mood } from "./look-catalogue";

const place = (id: string) => `Place: block shader-extra, design "${id}".`;
const WORDS = "Words: wider than tall, on the chosen text side; "
  + "else at the top.";

// mostly light pictures, as seen at full width
const LIGHT = new Set(["dune-sea", "paper-hills", "palm-shade",
  "wood-rings", "ink-bloom"]);

const design = (s: SpecA): LookCatalogueEntry => ({
  id: `look.${s.id}`, unit: "shader-library", family: s.family,
  name: s.name, mood: s.mood, use: s.use, avoid: s.avoid,
  tone: LIGHT.has(s.id) ? "light" : "dark", sided: true,
  motion: (s.pace ?? 1) < 1 || s.mood.some((m) => m === "calm"
    || m === "quiet") ? "still" : "moving",
  summary: `${s.about} Use: ${s.use} Not: ${s.avoid} ${WORDS} `
    + place(s.id),
  tune: [...rowA(s).ranges.map((r) => marketingLookKey(
    techniqueA(s).labels[r.slot]!)), "speed", "textSide",
    "colour0", "colour1", "colour2", "colour3"] });

const BY_PALETTE: Record<string, Mood> = { lagoon: "calm", ember: "bold",
  orchid: "playful", cobalt: "precise", meadow: "calm", rose: "playful",
  saffron: "bold", slate: "quiet", glacier: "quiet", dusk: "editorial",
  jade: "calm", copper: "editorial" };

const lum = (hex: string) => [1, 3, 5].reduce((n, i, k) => n
  + parseInt(hex.slice(i, i + 2), 16) / 255 * [.21, .72, .07][k]!, 0);

const editor = (l: MarketingLookRow): LookCatalogueEntry => {
  const t = marketingTechniqueById(l.tech);
  const mood = BY_PALETTE[l.id.split("-")[0]!] ?? "calm";
  const bright = l.colours.length > 0 && l.colours.reduce(
    (n, c) => n + lum(c), 0) / l.colours.length > .55;
  const avoid = "Behind long reading.";
  return { id: `look.${l.id}`, unit: "shader-library", family: "abstract",
    name: l.name, mood: [mood], use: t.about, avoid, sided: false,
    tone: bright ? "light" : "dark",
    motion: mood === "bold" || mood === "playful" ? "moving" : "still",
    summary: `${t.about} Use: an abstract backdrop. Not: ${avoid} `
      + place(l.id),
    tune: marketingLookSchema(l, t).controls.map((c) => c.key) };
};

const OWN = new Set(SPECS_A.map((s) => s.id));
export const EDITOR_ENTRIES = (looksJson as MarketingLookRow[])
  .filter((l) => !OWN.has(l.id)).map(editor);
export const DESIGN_ENTRIES = SPECS_A.map(design);
