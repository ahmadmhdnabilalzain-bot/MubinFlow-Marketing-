// Synthetic control: a non-negative mix of control markets that tracks
// the treated series before the test. The idea is the one in
// GeoLift, CausalImpact and matched_markets; the code is ours.

/** Series for one market, sliced to the same days. */
export type Series = readonly number[];

/**
 * Non-negative least squares by coordinate descent with a small ridge.
 * Rows are days, columns are controls. Returns one weight per control.
 */
export function fitWeights(y: Series, xs: readonly Series[],
  ridge = 1e-6, rounds = 400): number[] {
  const w = xs.map(() => 0);
  const pred = y.map(() => 0);
  const norms = xs.map((x) => x.reduce((a, v) => a + v * v, 0) || 1);
  for (let r = 0; r < rounds; r++) {
    let move = 0;
    for (let j = 0; j < xs.length; j++) {
      const x = xs[j] as Series;
      let dot = 0;
      for (let i = 0; i < y.length; i++) {
        dot += (x[i] as number) * ((y[i] as number) - (pred[i] as number)
          + (w[j] as number) * (x[i] as number));
      }
      const next = Math.max(0, dot / (((norms[j] as number)) * (1 + ridge)));
      const d = next - (w[j] as number);
      if (d !== 0) {
        for (let i = 0; i < y.length; i++) {
          pred[i] = (pred[i] as number) + d * (x[i] as number);
        }
      }
      w[j] = next;
      move = Math.max(move, Math.abs(d));
    }
    if (move < 1e-9) break;
  }
  return w;
}

export function combine(xs: readonly Series[], w: readonly number[],
  from = 0, to?: number): number[] {
  const end = to ?? (xs[0]?.length ?? 0);
  const out: number[] = [];
  for (let i = from; i < end; i++) {
    let s = 0;
    for (let j = 0; j < xs.length; j++) {
      s += (w[j] as number) * ((xs[j] as Series)[i] as number);
    }
    out.push(s);
  }
  return out;
}

export function sumSeries(xs: readonly Series[], from = 0,
  to?: number): number[] {
  return combine(xs, xs.map(() => 1), from, to);
}
