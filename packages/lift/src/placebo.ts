// Placebo windows: pretend the test ran on days before it did, fit on
// what came before each window, and see how far the forecast missed.
// The spread of those misses is the honest noise of this design, and
// it feeds both the power table and the readout interval.
import { combine, fitWeights, type Series } from "./synth";

export interface PlaceboOptions {
  minTrain?: number;
  maxWindows?: number;
}

/** Relative miss of each window: (actual - forecast) / forecast. */
export function placeboMisses(y: Series, xs: readonly Series[],
  end: number, len: number, opt: PlaceboOptions = {}): number[] {
  const minTrain = opt.minTrain ?? 28;
  const maxWindows = opt.maxWindows ?? 40;
  const last = end - len;
  if (last < minTrain) return [];
  const span = last - minTrain + 1;
  const step = Math.max(1, Math.ceil(span / maxWindows));
  const out: number[] = [];
  for (let s = last; s >= minTrain; s -= step) {
    const m = oneMiss(y, xs, s, len);
    if (m !== null) out.push(m);
  }
  return out;
}

function oneMiss(y: Series, xs: readonly Series[], start: number,
  len: number): number | null {
  const train = xs.map((x) => x.slice(0, start));
  const w = fitWeights(y.slice(0, start), train);
  const fc = combine(xs, w, start, start + len);
  let f = 0;
  let a = 0;
  for (let i = 0; i < len; i++) {
    f += fc[i] as number;
    a += y[start + i] as number;
  }
  return f > 0 ? (a - f) / f : null;
}

/** How many non-overlapping placebo windows the history holds. */
export function independentWindows(end: number, len: number,
  minTrain = 28): number {
  return Math.max(0, Math.floor((end - minTrain) / len));
}
