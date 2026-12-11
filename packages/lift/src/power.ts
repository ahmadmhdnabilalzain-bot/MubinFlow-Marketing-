// Power: the smallest lift a test of this length can see, and what
// that means for the budget. Noise comes from placebo windows, so it
// includes the cost of fitting the controls, not just day-to-day wobble.
import { independentWindows, placeboMisses } from "./placebo";
import { rms, normalInv, mean } from "./stats";
import { sumSeries } from "./synth";
import type { Panel } from "./types";

export interface PowerInput {
  panel: Panel;
  treated: string[];
  controls: string[];
  /** Last pre-period day, exclusive: the test would start here. */
  end: number;
  durationDays: number;
  /** Media spend in the test markets over the whole test. */
  budget: number;
  /** Return per unit of spend you hope for; optional. */
  assumedIroas?: number;
  alpha?: number;
  power?: number;
}

export interface PowerResult {
  durationDays: number;
  /** Smallest lift (share of baseline) seen at this alpha and power. */
  minimumDetectableLift: number;
  baselineOutcome: number;
  minimumDetectableIncrement: number;
  /** Return per unit of spend the test needs to see that lift. */
  requiredIroas: number;
  expectedLift: number | null;
  enoughPower: boolean | null;
  windowsUsed: number;
  note: string;
}

export function minimumDetectableLift(inp: PowerInput): PowerResult {
  const { panel, treated, controls, end, durationDays: d } = inp;
  const get = (id: string) => (panel.markets[id] ?? []).slice(0, end);
  const y = sumSeries(treated.map(get));
  const misses = placeboMisses(y, controls.map(get), end, d);
  const few = misses.length < 3 || independentWindows(end, d) < 2;
  const sigma = few ? NaN : rms(misses);
  const z = normalInv(1 - (inp.alpha ?? 0.05) / 2)
    + normalInv(inp.power ?? 0.8);
  const base = mean(y.slice(-28)) * d;
  const mdl = z * sigma;
  const inc = mdl * base;
  const exp = inp.assumedIroas === undefined ? null
    : (inp.assumedIroas * inp.budget) / base;
  return {
    durationDays: d, minimumDetectableLift: mdl, baselineOutcome: base,
    minimumDetectableIncrement: inc,
    requiredIroas: inp.budget > 0 ? inc / inp.budget : Infinity,
    expectedLift: exp,
    enoughPower: exp === null || Number.isNaN(mdl) ? null : exp >= mdl,
    windowsUsed: misses.length, note: note(misses.length, y.length, d),
  };
}

function note(windows: number, days: number, d: number): string {
  if (windows < 3) return `too little history for a ${d}-day test: ${days}`
    + " days before it; gather more weeks or shorten the test";
  if (windows < 8) return "few placebo windows; treat the figure as rough";
  return "from placebo windows on the history before the test";
}

/** The same figure across several durations, to choose a length. */
export function powerCurve(inp: PowerInput,
  durations: number[]): PowerResult[] {
  return durations.map((d) => minimumDetectableLift(
    { ...inp, durationDays: d, budget: inp.budget * (d / inp.durationDays) }));
}

