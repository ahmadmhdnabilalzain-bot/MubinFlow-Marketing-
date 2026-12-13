// Sample ratio mismatch: do the visitor counts match the planned split?
import { chiSquareSf } from "./math";

export type SrmResult = {
  chiSquare: number;
  degreesOfFreedom: number;
  pValue: number;
  mismatch: boolean;
  threshold: number;
  expected: number[];
  note: string;
};

/**
 * `counts` are the visitors seen in each arm; `split` the planned shares
 * (any positive numbers, scaled to sum to one). A p-value under 0.001
 * is the usual alarm: it fires rarely by chance, and a real mismatch
 * means the arms are no longer comparable.
 */
export function sampleRatioMismatch(
  counts: readonly number[], split?: readonly number[], threshold = 0.001,
): SrmResult {
  if (counts.length < 2) throw new RangeError("need two arms or more");
  const shares = split ?? counts.map(() => 1);
  if (shares.length !== counts.length || shares.some((s) => !(s > 0))) {
    throw new RangeError("split must be positive, one per arm");
  }
  const total = counts.reduce((s, c) => s + c, 0);
  const sum = shares.reduce((s, c) => s + c, 0);
  const expected = shares.map((s) => (total * s) / sum);
  const chi = counts.reduce(
    (s, c, i) => s + (c - expected[i]!) ** 2 / expected[i]!, 0);
  const df = counts.length - 1;
  const p = chiSquareSf(chi, df);
  const mismatch = p < threshold;
  const note = mismatch
    ? "Visitor counts do not match the planned split. Do not read the " +
      "result until the cause is found (a redirect, a bot filter, or " +
      "a tracking gap in one arm)."
    : "Visitor counts match the planned split.";
  return { chiSquare: chi, degreesOfFreedom: df, pValue: p, mismatch,
    threshold, expected, note };
}
