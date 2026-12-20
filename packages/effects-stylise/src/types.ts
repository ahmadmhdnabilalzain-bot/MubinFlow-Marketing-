import type { MarketingRaster } from '@payroll/marketing-image-effects';

/** One mark an effect made: a cell, a block or a tracked blob. */
export interface StyliseMark {
  kind: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
}

/** What every stylise effect returns. */
export interface StyliseResult {
  raster: MarketingRaster;
  /** An editable vector version of the marks. */
  svg: string;
  marks: StyliseMark[];
  /** Plain numbers about the run, for the proof file. */
  info: Record<string, number>;
}

export type StyliseEffect = (src: MarketingRaster,
  options?: never) => StyliseResult;
