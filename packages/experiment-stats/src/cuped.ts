// CUPED (Deng et al.): remove the part of a metric that a pre-experiment
// measure of the same visitor already explains. Same mean difference,
// smaller variance, so a result arrives sooner.
import { covariance, mean, valueArm, type ArmStats } from "./arms";

export type CupedInput = {
  /** In-experiment value per visitor. */
  y: readonly number[];
  /** Pre-experiment value per visitor (same order, same metric ideally). */
  x: readonly number[];
};

export type CupedResult = {
  theta: number;
  control: ArmStats;
  treatment: ArmStats;
  /** Share of variance removed, averaged over both arms (0 to 1). */
  varianceReduction: number;
};

function checked(a: CupedInput): void {
  if (a.x.length !== a.y.length || a.y.length < 3) {
    throw new RangeError("x and y need the same length, at least 3");
  }
}

export function cuped(c: CupedInput, t: CupedInput): CupedResult {
  checked(c);
  checked(t);
  const x = [...c.x, ...t.x];
  const y = [...c.y, ...t.y];
  const varX = covariance(x, x);
  const theta = varX === 0 ? 0 : covariance(x, y) / varX;
  const xbar = mean(x);
  const adjust = (a: CupedInput) =>
    valueArm(a.y.map((v, i) => v - theta * (a.x[i]! - xbar)));
  const control = adjust(c);
  const treatment = adjust(t);
  const raw = (valueArm(c.y).variance + valueArm(t.y).variance) / 2;
  const after = (control.variance + treatment.variance) / 2;
  return { theta, control, treatment,
    varianceReduction: raw === 0 ? 0 : 1 - after / raw };
}
