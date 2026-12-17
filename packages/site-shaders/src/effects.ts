// The live effect library (LEDGER 4ng): seven effects written for this
// package, each a WebGL1 fragment shader driven by brand colours. The
// body is joined to the shared head (glsl.ts) by presets.ts.
import { BLOB, GLASS } from "./fx-sphere";
import { CHROMA, GALLERY } from "./fx-gallery";
import { FILM } from "./fx-film";
import { ORB } from "./fx-orb";
import { PLATE } from "./fx-art";
import { TUNNEL } from "./fx-tunnel";

export type MarketingEffectName = "orb" | "blob" | "glass" | "gallery"
  | "tunnel" | "chroma" | "film";
export const MARKETING_EFFECT_NAMES: readonly MarketingEffectName[] = [
  "orb", "blob", "glass", "gallery", "tunnel", "chroma", "film"];
/** "plate" is not an effect: one card face, for the demo atlas. */
export type MarketingPlateName = "plate";
export const MARKETING_EFFECT_BODY: Record<MarketingEffectName |
  MarketingPlateName, string> = { orb: ORB, blob: BLOB, glass: GLASS,
  gallery: GALLERY, tunnel: TUNNEL, chroma: CHROMA, film: FILM,
  plate: PLATE };
