// Named looks for the particles, lines, ripples and waves shaders: a
// palette and a setting of the shader's own slider, so a maker can pick
// "Dune embers" or "Lagoon contour" per brief. A look is settings the
// shader already accepts (colour0..4, intensity, its own slider).
import { COOL, DUNE, LAGOON, NIGHT, ROSE, WARM } from "./shaders/palette";
import { marketingShaderById } from "./shaders";
import { marketingShaderDefaults, marketingShaderNormalise,
  marketingShaderSchema } from "./schema";
import type { MarketingShaderSettings } from "./types";

export type MarketingShaderLook = {
  id: string; shader: string; name: string;
  colours: readonly string[]; intensity: number; own: number };

const PAL = { dune: DUNE, lagoon: LAGOON, rose: ROSE, cool: COOL,
  warm: WARM, night: NIGHT } as const;
type Pal = keyof typeof PAL;
const NAMES: Record<Pal, string> = { dune: "Dune", lagoon: "Lagoon",
  rose: "Rose", cool: "Cobalt", warm: "Amber", night: "Midnight" };

// shader id, then three [palette, intensity, own slider] looks.
const TABLE: Record<string, [Pal, number, number][]> = {
  "ember-rise": [["dune", 1, 0.6], ["rose", 0.9, 0.9], ["night", 1.1, 0.4]],
  "star-drift": [["night", 1, 0.75], ["cool", 0.9, 0.5], ["lagoon", 1, 1]],
  "dust-motes": [["rose", 1, 0.22], ["dune", 0.9, 0.3], ["lagoon", 1, 0.14]],
  "contour-flow": [["lagoon", 1, 14], ["dune", 0.9, 22], ["night", 1, 8]],
  "thread-field": [["cool", 1, 48], ["rose", 0.9, 70], ["dune", 1, 30]],
  "hatch-drift": [["dune", 1, 44], ["night", 1, 60], ["lagoon", 0.9, 28]],
  "pond-rings": [["lagoon", 1, 1.4], ["night", 1, 2], ["rose", 0.9, 1]],
  "rain-glass": [["night", 1, 6], ["lagoon", 1, 4], ["warm", 0.9, 8]],
  "heat-shimmer": [["dune", 1, 0.09], ["warm", 1, 0.16], ["rose", 0.9, 0.05]],
  "swell-layers": [["rose", 1, 0.26], ["lagoon", 1, 0.36], ["dune", 0.9, 0.16]],
  "dune-bands": [["dune", 1, 0.65], ["rose", 0.9, 1], ["night", 1, 0.35]],
  "cymatic-plate": [["cool", 1, 4], ["lagoon", 1, 6], ["dune", 0.9, 3]],
};

export const MARKETING_SHADER_LOOKS: readonly MarketingShaderLook[] =
  Object.entries(TABLE).flatMap(([shader, rows]) => rows.map(
    ([pal, intensity, own], i) => ({
      id: `${shader}-${pal}`, shader, colours: PAL[pal], intensity, own,
      name: `${NAMES[pal]} ${marketingShaderById(shader).name
        .toLowerCase()}${i === 0 ? "" : ` ${i + 1}`}` })));

export const marketingShaderLooks = (shader: string):
  MarketingShaderLook[] => MARKETING_SHADER_LOOKS.filter(
  (l) => l.shader === shader);

/** The settings a look sets, checked against the shader's schema. */
export function marketingShaderLookSettings(lookId: string):
  MarketingShaderSettings {
  const l = MARKETING_SHADER_LOOKS.find((x) => x.id === lookId);
  if (!l) throw new Error(`no such look: ${lookId}`);
  const d = marketingShaderById(l.shader);
  const schema = marketingShaderSchema(d);
  const raw: Record<string, unknown> = { intensity: l.intensity,
    [d.extra.key]: l.own };
  l.colours.forEach((c, i) => { raw[`colour${i}`] = c; });
  return marketingShaderNormalise(schema,
    { ...marketingShaderDefaults(schema), ...raw });
}
