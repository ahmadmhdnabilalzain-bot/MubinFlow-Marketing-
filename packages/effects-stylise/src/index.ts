import type { MarketingRaster } from '@payroll/marketing-image-effects';
import { guilloche } from './guilloche';
import { recursiveGrid } from './grid';
import { mondrian } from './mondrian';
import { pixelStretch } from './stretch';
import { trackingMarkers } from './tracking';
import type { StyliseResult } from './types';

export { guilloche } from './guilloche';
export type { GuillocheOptions } from './guilloche';
export { recursiveGrid } from './grid';
export type { GridOptions } from './grid';
export { mondrian } from './mondrian';
export type { MondrianOptions } from './mondrian';
export { trackingMarkers } from './tracking';
export type { MarkerKind, TrackingOptions } from './tracking';
export { pixelStretch } from './stretch';
export type { StretchDirection, StretchOptions } from './stretch';
export type { StyliseMark, StyliseResult } from './types';

export const STYLISE_IDS = ['guilloche', 'recursive-grid', 'mondrian',
  'tracking', 'pixel-stretch'] as const;
export type StyliseId = (typeof STYLISE_IDS)[number];

const RUN: Record<StyliseId, (s: MarketingRaster,
  o?: Record<string, unknown>) => StyliseResult> = {
  'guilloche': guilloche, 'recursive-grid': recursiveGrid, mondrian,
  'tracking': trackingMarkers, 'pixel-stretch': pixelStretch,
};

/** Runs one effect by id; an id we do not have is an error. */
export function stylise(id: string, src: MarketingRaster,
  options: Record<string, unknown> = {}): StyliseResult {
  const run = RUN[id as StyliseId];
  if (!run) throw new Error(`no stylise effect "${id}": have `
    + STYLISE_IDS.join(', '));
  return run(src, options);
}
export { WEB_BLOCKS } from "./web-blocks";
