// Bayesian readouts. Conversion: Beta-Binomial. Revenue and other
// means: a normal posterior for each arm's mean (large-sample).
import type { ArmStats } from "./arms";
import { betaI, lnGamma, normCdf, normPdf, normQuantile } from "./math";
import { betaDraw, seeded } from "./rng";
import { relative, type Interval } from "./frequentist";

export type BayesResult = {
  chanceToBeat: number;
  /** Mean value given up by shipping the treatment if control is better. */
  expectedLossShipping: number;
  /** Mean value given up by staying on control if treatment is better. */
  expectedLossStaying: number;
  relativeLift: number | null;
  relativeInterval: Interval | null;
  level: number;
};

export type Prior = { alpha: number; beta: number };

const GRID = 4000;

// Where the density of a Beta lies: 12 standard deviations each side of
// its mean, so that a large test's narrow peak still gets the points.
function spread({ alpha, beta }: Prior): [number, number] {
  const n = alpha + beta, mean = alpha / n;
  const sd = Math.sqrt(mean * (1 - mean) / (n + 1));
  return [Math.max(0, mean - 12 * sd), Math.min(1, mean + 12 * sd)];
}

// P(B > A) for independent Beta posteriors by the midpoint rule on the
// density of A: deterministic, no sampling noise.
export function betaChanceToBeat(a: Prior, b: Prior): number {
  const [lo, hi] = spread(a);
  const step = (hi - lo) / GRID;
  let total = 0;
  for (let i = 0; i < GRID; i++) {
    const x = lo + (i + 0.5) * step;
    const pdfA = Math.exp(
      (a.alpha - 1) * Math.log(x) + (a.beta - 1) * Math.log(1 - x) -
      logBeta(a.alpha, a.beta));
    total += pdfA * (1 - betaI(x, b.alpha, b.beta)) * step;
  }
  return total;
}

function logBeta(a: number, b: number): number {
  return lnGamma(a) + lnGamma(b) - lnGamma(a + b);
}

export function bayesConversion(
  nC: number, convC: number, nT: number, convT: number,
  opts: { prior?: Prior; draws?: number; level?: number; seed?: number } = {},
): BayesResult {
  const prior = opts.prior ?? { alpha: 1, beta: 1 };
  const level = opts.level ?? 0.95;
  const pc = { alpha: prior.alpha + convC, beta: prior.beta + nC - convC };
  const pt = { alpha: prior.alpha + convT, beta: prior.beta + nT - convT };
  const rng = seeded(opts.seed ?? 7);
  const n = opts.draws ?? 40000;
  let lossShip = 0;
  let lossStay = 0;
  const lifts: number[] = [];
  for (let i = 0; i < n; i++) {
    const c = betaDraw(rng, pc.alpha, pc.beta);
    const t = betaDraw(rng, pt.alpha, pt.beta);
    lossShip += Math.max(c - t, 0);
    lossStay += Math.max(t - c, 0);
    if (c > 0) lifts.push((t - c) / c);
  }
  lifts.sort((x, y) => x - y);
  const q = (p: number) => lifts[Math.floor(p * (lifts.length - 1))]!;
  const tail = (1 - level) / 2;
  return {
    chanceToBeat: betaChanceToBeat(pc, pt),
    expectedLossShipping: lossShip / n, expectedLossStaying: lossStay / n,
    relativeLift: q(0.5), relativeInterval: { low: q(tail), high: q(1 - tail) },
    level,
  };
}

export function bayesMeans(
  c: ArmStats, t: ArmStats, level = 0.95,
): BayesResult {
  const diff = t.mean - c.mean;
  const se = Math.sqrt(c.variance / c.n + t.variance / t.n);
  if (se === 0) {
    return { chanceToBeat: diff > 0 ? 1 : 0.5, expectedLossShipping: 0,
      expectedLossStaying: 0, relativeLift: null, relativeInterval: null,
      level };
  }
  const z = diff / se;
  // E[max(X,0)] for X ~ N(mu, s^2) is mu*Phi(mu/s) + s*phi(mu/s).
  const stay = diff * normCdf(z) + se * normPdf(z);
  const ship = -diff * normCdf(-z) + se * normPdf(z);
  const rel = relativeInterval(c, t, level);
  return { chanceToBeat: normCdf(z), expectedLossShipping: ship,
    expectedLossStaying: stay, relativeLift: rel?.lift ?? null,
    relativeInterval: rel?.interval ?? null, level };
}

function relativeInterval(c: ArmStats, t: ArmStats, level: number) {
  return relative(c, t, normQuantile(1 - (1 - level) / 2));
}
