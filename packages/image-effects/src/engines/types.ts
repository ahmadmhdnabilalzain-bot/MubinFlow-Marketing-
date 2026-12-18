import type { MarketingParams } from '../params';
import type { MarketingRaster } from '../raster';

export interface MarketingEffectResult {
  raster: MarketingRaster;
  /** An editable vector version, when the effect is made of marks. */
  svg?: string;
  /** A plain-text version, for the glyph effects. */
  txt?: string;
}

export type MarketingEngine = (src: MarketingRaster,
  p: MarketingParams, t: number) => MarketingEffectResult;
