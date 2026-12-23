import type { MarketingTechnique } from "./types";
import { ARMS, FLUID, FOLDS, PLEAT, RAYS, SHAFTS } from "./engine-a";
import { BEAM, CHLADNI, CREST, DRIP, FLUTES, FOIL, HALFTONE, HORIZON }
  from "./engine-b";

import { DITHER_WAVE, FLUTE_GLASS, STRIPE_FOLDS, WAVE_BANDS, WAVE_CENTRE }
  from "./engine-c";
import { ABYSS, COMETS, DOT_GRADIENT, ECLIPSE, FILAMENT_FLOW, FLOAT_GLASS,
  HALFTONE_ORBIT, HALO, IRID_FLOW } from "./engine-d";
import { GRAINS, LIQUID, NEURAL, PETAL, PHOSPHOR, PIXEL_BEAMS, TELEVISION,
  VEIL, WARP } from "./engine-e";
import { BLOOM, DUST, GRAIN_R, RINGS, RIPPLE, SILK_CURRENT, SILVER_STREAM,
  SIRI, SPECTRUM, TERRAIN } from "./engine-f";

import { TECHNIQUES_A } from "./shader-a";

export const MARKETING_TECHNIQUES: readonly MarketingTechnique[] = [
  FLUID, FOLDS, PLEAT, SHAFTS, RAYS, ARMS, HORIZON, FOIL, CHLADNI, CREST,
  BEAM, HALFTONE, FLUTES, DRIP, FLUTE_GLASS, WAVE_BANDS, WAVE_CENTRE,
  STRIPE_FOLDS, DITHER_WAVE, ABYSS, ECLIPSE, COMETS, FILAMENT_FLOW,
  FLOAT_GLASS, DOT_GRADIENT, HALFTONE_ORBIT, HALO, IRID_FLOW, PETAL, WARP,
  LIQUID, GRAINS, NEURAL, TELEVISION, VEIL, PHOSPHOR, PIXEL_BEAMS, BLOOM,
  SPECTRUM, RIPPLE, RINGS, GRAIN_R, SILK_CURRENT, SILVER_STREAM, SIRI,
  TERRAIN, DUST, ...TECHNIQUES_A];

export const marketingTechniqueById = (id: string): MarketingTechnique => {
  const t = MARKETING_TECHNIQUES.find((x) => x.id === id);
  if (!t) throw new Error(`no such technique: ${id}`);
  return t;
};
