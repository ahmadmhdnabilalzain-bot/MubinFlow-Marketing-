// Sample-size planning: how many visitors, how long, or how small an
// effect a given test can see.
import { normQuantile } from "./math";

export type PlanOpts = { alpha?: number; power?: number };

function zs(o: PlanOpts): { za: number; zb: number } {
  const alpha = o.alpha ?? 0.05;
  const power = o.power ?? 0.8;
  return { za: normQuantile(1 - alpha / 2), zb: normQuantile(power) };
}

/** Visitors per arm to see `baseline` move to `baseline * (1 + lift)`. */
export function sampleSizeProportion(
  baseline: number, relativeLift: number, o: PlanOpts = {},
): number {
  const p1 = baseline;
  const p2 = baseline * (1 + relativeLift);
  if (!(p1 > 0 && p1 < 1 && p2 > 0 && p2 < 1) || relativeLift === 0) {
    throw new RangeError("rates must stay inside (0,1) and differ");
  }
  const { za, zb } = zs(o);
  const pbar = (p1 + p2) / 2;
  const top = za * Math.sqrt(2 * pbar * (1 - pbar)) +
    zb * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2));
  return Math.ceil(top ** 2 / (p2 - p1) ** 2);
}

/** Visitors per arm to see a mean move by `delta`, per-visitor sd `sd`. */
export function sampleSizeMean(
  sd: number, delta: number, o: PlanOpts = {},
): number {
  if (!(sd > 0) || delta === 0) throw new RangeError("sd>0 and delta!=0");
  const { za, zb } = zs(o);
  return Math.ceil((2 * (za + zb) ** 2 * sd ** 2) / delta ** 2);
}

/** CUPED shrinks the variance, so it shrinks the sample by 1 - rho^2. */
export function withCuped(n: number, correlation: number): number {
  return Math.ceil(n * (1 - correlation ** 2));
}

/** Smallest relative lift a test of `n` per arm can detect. */
export function minDetectableLift(
  baseline: number, n: number, o: PlanOpts = {},
): number {
  let lo = 1e-6;
  let hi = Math.min(10, (1 - baseline) / baseline - 1e-6);
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (sampleSizeProportion(baseline, mid, o) > n) lo = mid;
    else hi = mid;
  }
  return hi;
}

/** Whole days to reach `perArm` visitors with `dailyVisitors` in total. */
export function daysNeeded(
  perArm: number, dailyVisitors: number, arms = 2,
): number {
  if (!(dailyVisitors > 0)) throw new RangeError("dailyVisitors > 0");
  return Math.ceil((perArm * arms) / dailyVisitors);
}
