// What may be offered to a client (5ad, 4sf, 4tn): no effect that draws
// a thing a visitor would name, and a card effect only with pictures.
// The library and the editor read this one list. The shaders themselves
// stay in the package.
import { MARKETING_EFFECT_NAMES, type MarketingEffectName }
  from "./effects";
import { PRESET_NAMES, type PresetName } from "./presets";

const WHY = "objects are never drawn in code: ask the picture seat for a "
  + "generated picture or film, or use the client's own picture or a "
  + "supplied 3D model";

const DRAWN: Partial<Record<PresetName, string>> = {
  grain: "it draws a grain field as the picture",
  mesh: "it draws a colour mesh as the picture",
  noise: "it draws a noise field as the picture",
  beams: "it draws beams of light as the picture",
  orb: "it draws a globe with orbit rings",
  blob: "it draws an orrery of solid bodies",
  glass: "it draws a glass star",
  sculpt: "it draws a satin sculpture",
  star: "it draws a cut star and its frame",
  glow: "it draws nested glass arches",
  plate: "it draws a card face of scenes and objects",
};

/** The effects that show the order's pictures on cards. */
export const MARKETING_CARD_EFFECTS: readonly PresetName[] = ["gallery",
  "chroma", "tunnel", "film", "tilt", "marquee", "wobble", "carousel",
  "helix"];

export const MARKETING_OFFERED_EFFECTS: readonly MarketingEffectName[] =
  MARKETING_EFFECT_NAMES.filter((n) => !DRAWN[n]);

/** Everything a library or an editor may list, by name. */
export const MARKETING_OFFERED_PRESETS: readonly PresetName[] =
  [...PRESET_NAMES, ...MARKETING_EFFECT_NAMES].filter((n) => !DRAWN[n]);

/** Why a preset draws an object, or null when it does not. */
export const marketingDrawnReason = (name: string): string | null =>
  Object.hasOwn(DRAWN, name)
    ? `${name}: refused, ${DRAWN[name as PresetName]}; ${WHY}` : null;

/** Why `name` may not be given out with this atlas, or null. */
export function marketingEffectRefusal(name: PresetName,
  atlas?: string): string | null {
  const drawn = marketingDrawnReason(name);
  if (drawn) return drawn;
  return MARKETING_CARD_EFFECTS.includes(name) && !atlas
    ? `${name}: it shows the order's pictures on cards, so it needs a `
      + "picture atlas of them" : null;
}
