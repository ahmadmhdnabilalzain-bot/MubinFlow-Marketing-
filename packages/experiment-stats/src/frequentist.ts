// Welch two-sample test on means. A conversion rate is a mean of 0/1
// values, so one test serves conversion and revenue metrics.
import type { ArmStats } from "./arms";
import { normCdf, tCdf, tQuantile } from "./math";

export type Interval = { low: number; high: number };

export type FrequentistResult = {
  control: number;
  treatment: number;
  difference: number;
  differenceInterval: Interval;
  /** (treatment - control) / control, by the delta method. */
  relativeLift: number | null;
  relativeInterval: Interval | null;
  standardError: number;
  degreesOfFreedom: number;
  tStatistic: number;
  pValue: number;
  alpha: number;
};

export function welch(
  control: ArmStats, treatment: ArmStats, alpha = 0.05,
): FrequentistResult {
  const vc = control.variance / control.n;
  const vt = treatment.variance / treatment.n;
  const se = Math.sqrt(vc + vt);
  const diff = treatment.mean - control.mean;
  const df = se === 0 ? Infinity : (vc + vt) ** 2 /
    (vc ** 2 / (control.n - 1) + vt ** 2 / (treatment.n - 1));
  const t = se === 0 ? 0 : diff / se;
  const p = se === 0 ? 1 : 2 * (1 - tCdf(Math.abs(t), df));
  const crit = tQuantile(1 - alpha / 2, df);
  const rel = relative(control, treatment, crit);
  return {
    control: control.mean, treatment: treatment.mean, difference: diff,
    differenceInterval: { low: diff - crit * se, high: diff + crit * se },
    relativeLift: rel?.lift ?? null, relativeInterval: rel?.interval ?? null,
    standardError: se, degreesOfFreedom: df, tStatistic: t,
    pValue: Math.min(1, Math.max(0, p)), alpha,
  };
}

// Ratio (mt - mc) / mc with independent arms: first-order delta method.
export function relative(c: ArmStats, t: ArmStats, crit: number) {
  if (c.mean === 0) return null;
  const lift = (t.mean - c.mean) / c.mean;
  const variance = t.variance / (t.n * c.mean ** 2) +
    (t.mean ** 2 * c.variance) / (c.n * c.mean ** 4);
  const se = Math.sqrt(variance);
  const interval = { low: lift - crit * se, high: lift + crit * se };
  return { lift, se, interval };
}

/** Large-sample z version, for when only a normal tail is wanted. */
export function zPValue(z: number): number {
  return 2 * (1 - normCdf(Math.abs(z)));
}
