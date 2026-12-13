// The readout: what the treated markets did against what the weighted
// controls say they would have done, with an interval from placebo
// windows run on the days before the test.
import { independentWindows, placeboMisses } from "./placebo";
import { combine, fitWeights, sumSeries } from "./synth";
import { normalInv, rms, sum } from "./stats";
import type { Interval, Panel } from "./types";

export interface ReadoutInput {
  panel: Panel;
  treated: string[];
  controls: string[];
  /** Index of the first test day. */
  start: number;
  /** Index after the last test day. Default: end of the panel. */
  stop?: number;
  /** Media spend in the treated markets during the test. */
  spend?: number;
  level?: number;
}

export interface Readout {
  weights: Record<string, number>;
  actual: number;
  counterfactual: number;
  incremental: number;
  lift: number;
  liftInterval: Interval;
  incrementalInterval: Interval;
  iroas: number | null;
  iroasInterval: Interval | null;
  /** Share of placebo windows that missed by as much as the test did. */
  placeboP: number | null;
  placeboWindows: number;
  verdict: "lift" | "no-clear-lift" | "decline" | "too-noisy";
  caveats: string[];
}

export function readout(inp: ReadoutInput): Readout {
  const { panel, treated, controls, start } = inp;
  const stop = inp.stop ?? (panel.dates.length);
  const level = inp.level ?? 0.95;
  const get = (id: string) => panel.markets[id] ?? [];
  const y = sumSeries(treated.map(get));
  const xs = controls.map(get);
  const w = fitWeights(y.slice(0, start), xs.map((x) => x.slice(0, start)));
  const cf = sum(combine(xs, w, start, stop));
  const actual = sum(y.slice(start, stop));
  const len = stop - start;
  const misses = placeboMisses(y, xs, start, len);
  const sigma = rms(misses);
  const lift = cf > 0 ? (actual - cf) / cf : 0;
  const z = normalInv(1 - (1 - level) / 2) * inflate(misses.length);
  const liftInterval = { low: lift - z * sigma, high: lift + z * sigma,
    level };
  const weights: Record<string, number> = {};
  controls.forEach((c, j) => { weights[c] = w[j] as number; });
  return finish(inp, { weights, actual, counterfactual: cf, lift,
    liftInterval, misses, sigma, len });
}

function inflate(windows: number): number {
  return windows < 8 ? 1.25 : 1;
}

interface Parts {
  weights: Record<string, number>; actual: number; counterfactual: number;
  lift: number; liftInterval: Interval; misses: number[]; sigma: number;
  len: number;
}

function finish(inp: ReadoutInput, p: Parts): Readout {
  const cf = p.counterfactual;
  const { low, high, level } = p.liftInterval;
  const inc = (r: number) => r * cf;
  const spend = inp.spend && inp.spend > 0 ? inp.spend : null;
  const ratio = (r: number) => inc(r) / (spend as number);
  const noisy = p.misses.length < 3 || Number.isNaN(p.sigma)
    || independentWindows(inp.start, p.len) < 2;
  const placeboP = noisy ? null : (1 + p.misses.filter(
    (m) => Math.abs(m) >= Math.abs(p.lift)).length) / (1 + p.misses.length);
  return {
    weights: p.weights, actual: p.actual, counterfactual: cf,
    incremental: p.actual - cf, lift: p.lift, liftInterval: p.liftInterval,
    incrementalInterval: { low: inc(low), high: inc(high), level },
    iroas: spend ? ratio(p.lift) : null,
    iroasInterval: spend ? { low: ratio(low), high: ratio(high), level }
      : null,
    placeboP, placeboWindows: p.misses.length,
    verdict: noisy ? "too-noisy" : low > 0 ? "lift" : high < 0 ? "decline"
      : "no-clear-lift",
    caveats: caveats(p, noisy),
  };
}

function caveats(p: Parts, noisy: boolean): string[] {
  const out = ["Lift is measured in the test markets only; it does not"
    + " carry to other markets or other months by itself."];
  if (noisy) out.push("Too little history before the test to size the"
    + " noise; do not act on the figures.");
  else if (p.misses.length < 8) out.push("Few placebo windows: the"
    + " interval is widened and still rough.");
  return out;
}
