// The checks a 3D model or mockup must pass to be counted (LEDGER 4tn):
// it touches its base, and it is not a handful of untouched primitives.
// Read from the glb itself, never from what a record says about it.
import { readParts } from './glb-read.mjs';
import { groundReport, measures } from './model-metrics.mjs';

/** What a model needs to show detail, tuned on the first 3D batch (ten
 * code-made models: under 2,000 welded vertices, under 650 normal
 * directions) against two Blender-made models (over 4,000 and 1,700). */
export const DETAIL = { vertices: 2500, normalBins: 900,
  primitiveShare: 0.5 };

/** Problems with the ground contact of parts, in plain words. */
export function groundProblems(parts) {
  const g = groundReport(parts), mm = (v) => `${(v * 1000).toFixed(1)} mm`;
  const p = [];
  if (g.gap > g.tolerance) p.push(`floats ${mm(g.gap)} above its base`);
  if (g.sunk > 3 * g.tolerance) p.push(`sunk ${mm(g.sunk)} into its base`);
  if (g.floating.length > 0) {
    p.push(`${g.floating.length} part(s) touch nothing`);
  }
  return p;
}

/** Problems with the detail of parts: a handful of primitives. */
export function primitiveProblems(parts, t = DETAIL) {
  const m = measures(parts), p = [];
  if (m.vertices < t.vertices) {
    p.push(`only ${m.vertices} vertices (needs ${t.vertices})`);
  }
  if (m.normalBins < t.normalBins) {
    p.push(`only ${m.normalBins} surface directions (needs ${t.normalBins})`);
  }
  if (m.primitiveShare >= t.primitiveShare) {
    p.push(`${Math.round(m.primitiveShare * 100)}% untouched primitives`);
  }
  return p;
}

/** Both checks over a glb file's bytes. */
export function modelProblems(buf) {
  const parts = readParts(buf);
  if (parts.length === 0) return ['the glb holds no mesh'];
  return [...groundProblems(parts), ...primitiveProblems(parts)];
}
