// Checks the package makes about itself, used by its tests and by the
// live run: a control that does nothing is a bug, and the exports a
// page offers are the ones its render can really make.
import { marketingLook } from './looks';
import type { MarketingOverrides } from './params';
import type { MarketingEffectResult } from './engines/types';
import { marketingRender } from './render';
import type { MarketingRaster } from './raster';

export type MarketingRenderFn = (slug: string, src: MarketingRaster,
  over: MarketingOverrides, t: number) => MarketingEffectResult;

const meanDiff = (a: Float32Array, b: Float32Array): number => {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += Math.abs((a[i] ?? 0) - (b[i] ?? 0));
  return s / Math.max(1, a.length);
};

/** True when moving the control from its minimum to a point a third of
 * the way up its range changes the picture. `gate` holds the other
 * settings the control needs to be seen (a text, an inks choice). */
export function marketingControlActs(slug: string, key: string,
  src: MarketingRaster, gate: MarketingOverrides = {},
  render: MarketingRenderFn = marketingRender): boolean {
  const c = marketingLook(slug).controls.find((x) => x.key === key);
  if (!c) throw new Error(`image-effects: ${slug} has no control ${key}`);
  const at = (v: number): Float32Array => render(slug, src,
    { ...gate, nums: { ...gate.nums, [key]: v } }, 1).raster.data;
  return meanDiff(at(c.min), at(c.min + (c.max - c.min) * 0.37)) > 1e-5;
}

/** What a render of this page can be saved as: every page gives PNG and
 * JPEG; a result with marks as text also gives SVG and TXT. */
export function marketingExportsOf(r: MarketingEffectResult): string[] {
  const out = ['PNG', 'JPEG'];
  if (r.svg !== undefined) out.push('SVG');
  if (r.txt !== undefined) out.push('TXT');
  return out;
}
