import { MARKETING_ENGINES } from './engines';
import type { MarketingEffectResult } from './engines/types';
import { type MarketingOverrides, marketingParams } from './params';
import { MARKETING_PRESETS } from './presets';
import { marketingAutoLevel, type MarketingRaster } from './raster';

/** Engines that read tone cell by cell want a picture that uses the
 * whole range, so a dark photograph still fills them. */
const LEVELLED = new Set(['glyph', 'dither', 'riso', 'engrave', 'matrix',
  'bloomMosaic', 'pixelArt', 'contour', 'letterpress', 'drift', 'ink',
  'glass', 'oil']);

/** Renders one page's effect on a picture at time t (seconds). */
export function marketingRender(slug: string, src: MarketingRaster,
  over: MarketingOverrides = {}, t = 0): MarketingEffectResult {
  const preset = MARKETING_PRESETS[slug];
  if (!preset) throw new Error(`image-effects: no preset for ${slug}`);
  const engine = MARKETING_ENGINES[preset.engine];
  if (!engine) throw new Error(`image-effects: no engine ${preset.engine}`);
  const input = LEVELLED.has(preset.engine) ? marketingAutoLevel(src) : src;
  return engine(input, marketingParams(slug, preset, over), t);
}
