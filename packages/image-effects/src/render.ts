import { MARKETING_ENGINES } from './engines';
import type { MarketingEffectResult } from './engines/types';
import { type MarketingOverrides, marketingParams } from './params';
import { MARKETING_PRESETS } from './presets';
import { mapPixels } from './fx';
import { marketingAutoLevel, type MarketingRaster, tone } from './raster';

/** Engines that read tone cell by cell want a picture that uses the
 * whole range, so a dark photograph still fills them. */
const LEVELLED = new Set(['glyph', 'dither', 'riso', 'engrave', 'matrix',
  'bloomMosaic', 'pixelArt', 'contour', 'letterpress', 'drift', 'ink',
  'glass', 'oil']);

/** Renders one page's effect on a picture at time t (seconds). */
/** Engines that have contrast and brightness controls but do not apply
 * them themselves get the picture toned first. */
const PRETONED = new Set(['rain', 'trace', 'melt', 'contour', 'pixelArt']);

export function marketingRender(slug: string, src: MarketingRaster,
  over: MarketingOverrides = {}, t = 0): MarketingEffectResult {
  const preset = MARKETING_PRESETS[slug];
  if (!preset) throw new Error(`image-effects: no preset for ${slug}`);
  const engine = MARKETING_ENGINES[preset.engine];
  if (!engine) throw new Error(`image-effects: no engine ${preset.engine}`);
  const params = marketingParams(slug, preset, over);
  let input = LEVELLED.has(preset.engine) ? marketingAutoLevel(src) : src;
  if (PRETONED.has(preset.engine)) {
    input = mapPixels(input, (_x, _y, c) => tone(c, params.contrast(),
      params.brightness()));
  }
  return engine(input, params, t);
}
