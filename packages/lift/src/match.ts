// Matched markets: pick the test markets and the controls that track
// them best before the test. Candidates are scored on days held out
// from the fit, so a design that merely memorised the past loses.
import { fitWeights, combine, sumSeries, type Series } from "./synth";
import { correlation, mean } from "./stats";
import { spilloverPairs } from "./geo";
import type { Design, Panel } from "./types";

export interface MatchOptions {
  /** Markets that may be tested. Default: all. */
  candidates?: string[];
  /** Markets that may serve as controls. Default: all not treated. */
  pool?: string[];
  /** How many markets to treat together. Default 1. */
  size?: number;
  /** Share of pre-period days held out for scoring. Default 0.3. */
  holdout?: number;
  /** Designs to return, best first. Default 5. */
  top?: number;
  /** Most combinations to try. Default 500. */
  limit?: number;
}

export function combinations<T>(xs: readonly T[], k: number,
  limit: number): T[][] {
  const out: T[][] = [];
  const pick: T[] = [];
  const go = (from: number): void => {
    if (out.length >= limit) return;
    if (pick.length === k) { out.push([...pick]); return; }
    for (let i = from; i < xs.length; i++) {
      pick.push(xs[i] as T);
      go(i + 1);
      pick.pop();
    }
  };
  go(0);
  return out;
}

export function scoreDesign(panel: Panel, treated: string[],
  controls: string[], end: number, holdout = 0.3): Design {
  const get = (id: string): Series => (panel.markets[id] ?? []).slice(0, end);
  const y = sumSeries(treated.map(get));
  const xs = controls.map(get);
  const cut = Math.floor(end * (1 - holdout));
  const w = fitWeights(y.slice(0, cut), xs.map((x) => x.slice(0, cut)));
  const fit = combine(xs, w, cut, end);
  const real = y.slice(cut);
  const err = Math.sqrt(mean(real.map((v, i) =>
    (v - (fit[i] as number)) ** 2))) / (mean(real) || 1);
  const weights: Record<string, number> = {};
  controls.forEach((c, j) => { weights[c] = w[j] as number; });
  const refit = fitWeights(y, xs);
  controls.forEach((c, j) => { weights[c] = refit[j] as number; });
  return { treated, controls, weights, fitError: err,
    heldOutCorrelation: correlation(real, fit),
    warnings: warn(treated, controls, weights) };
}

function warn(t: string[], c: string[],
  weights: Record<string, number>): string[] {
  const out: string[] = [];
  const heavy = c.filter((id) => (weights[id] ?? 0) > 0);
  for (const [a, b] of spilloverPairs(t, heavy)) {
    out.push(`${a} and ${b} share daily travellers: spend may leak`);
  }
  if (heavy.length < 2) out.push("one control carries the design");
  return out;
}

/** Rank test-market choices by how well controls track them. */
export function matchMarkets(panel: Panel, end: number,
  opt: MatchOptions = {}): Design[] {
  const ids = Object.keys(panel.markets);
  const cands = opt.candidates ?? ids;
  const sets = combinations(cands, opt.size ?? 1, opt.limit ?? 500);
  const designs = sets.map((t) => {
    const pool = (opt.pool ?? ids).filter((id) => !t.includes(id));
    return scoreDesign(panel, t, pool, end, opt.holdout ?? 0.3);
  });
  designs.sort((a, b) => a.fitError - b.fitError);
  return designs.slice(0, opt.top ?? 5);
}
