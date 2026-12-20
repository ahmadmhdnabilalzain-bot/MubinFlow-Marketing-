// The render command's flags.
import type { RenderOptions } from './render';

/** --draft takes an optional share (default 0.5); the rest are flags. */
export function optionsOf(args: string[]): RenderOptions {
  const o: RenderOptions = {};
  const at = args.indexOf('--draft');
  if (at >= 0) {
    const n = Number(args[at + 1]);
    o.draft = Number.isFinite(n) && n >= 0.25 && n <= 1 ? n : 0.5;
  }
  if (args.includes('--no-measure')) o.skipMeasure = true;
  if (args.includes('--finished')) o.finished = true;
  const w = args.indexOf('--workers');
  if (w >= 0) o.workers = Math.max(1, Number(args[w + 1]) || 1);
  return o;
}
