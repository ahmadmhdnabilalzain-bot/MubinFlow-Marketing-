// Summaries of one arm, and helpers to build them from raw numbers.

export type ArmStats = {
  n: number;
  mean: number;
  /** Sample variance of the per-visitor value (n - 1 in the divisor). */
  variance: number;
};

export function conversionArm(n: number, conversions: number): ArmStats {
  if (!Number.isInteger(n) || n < 2) throw new RangeError("n must be >= 2");
  if (conversions < 0 || conversions > n) {
    throw new RangeError("conversions must be between 0 and n");
  }
  const p = conversions / n;
  return { n, mean: p, variance: (p * (1 - p) * n) / (n - 1) };
}

export function valueArm(values: readonly number[]): ArmStats {
  const n = values.length;
  if (n < 2) throw new RangeError("need at least two values");
  const mean = values.reduce((s, v) => s + v, 0) / n;
  const ss = values.reduce((s, v) => s + (v - mean) ** 2, 0);
  return { n, mean, variance: ss / (n - 1) };
}

export function mean(xs: readonly number[]): number {
  return xs.reduce((s, v) => s + v, 0) / xs.length;
}

export function covariance(
  xs: readonly number[], ys: readonly number[]): number {
  const mx = mean(xs);
  const my = mean(ys);
  let s = 0;
  for (let i = 0; i < xs.length; i++) s += (xs[i]! - mx) * (ys[i]! - my);
  return s / (xs.length - 1);
}
