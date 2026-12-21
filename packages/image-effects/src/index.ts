// image-effects: our own image-in, effect-out editors for the
// HorizonX texture pages (LEDGER 4oa, unit image-effect-editor): a
// control sheet and a pure renderer for each page, with PNG, JPEG, SVG
// and TXT exports. Nothing here reads a file or calls a model.
export { MARKETING_ENGINES } from './engines';
export type {
  MarketingEffectResult, MarketingEngine,
} from './engines/types';
export {
  marketingExportAt, marketingJpeg, marketingPng,
} from './export';
export {
  MARKETING_LOOKS, marketingLook,
} from './looks';
export type {
  MarketingChoice, MarketingControl, MarketingLook,
} from './looks';
export { marketingParams } from './params';
export type { MarketingOverrides, MarketingParams } from './params';
export { MARKETING_PRESETS } from './presets';
export type { MarketingPreset } from './presets';
export {
  marketingAutoLevel, marketingFromRgba8, marketingRaster,
  marketingToRgba8,
} from './raster';
export type { MarketingRaster } from './raster';
export { marketingRender } from './render';
export { marketingSampleScene } from './sample';
export { marketingControlActs, marketingExportsOf } from './check';
export {
  IMAGE_LOOK_SLUGS, MARKETING_WEB_BLOCKS,
} from './web-blocks';
