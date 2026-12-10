// The normal distribution, computed here so that no table is pasted
// in: the error function by its series (small arguments) and its
// continued fraction (large ones), and the inverse by Acklam's
// rational start refined by Newton steps. Good to about 1e-12.

const SQRT2 = Math.SQRT2;
const SQRT_PI = Math.sqrt(Math.PI);

function erfSeries(x: number): number {
  let term = x;
  let sum = x;
  for (let n = 1; n < 100; n++) {
    term *= -(x * x) / n;
    const add = term / (2 * n + 1);
    sum += add;
    if (Math.abs(add) < 1e-17 * Math.abs(sum)) break;
  }
  return (2 / SQRT_PI) * sum;
}

function erfcFraction(x: number): number {
  let t = x;
  for (let k = 80; k >= 1; k--) t = x + (k / 2) / t;
  return Math.exp(-x * x) / (SQRT_PI * t);
}

/** The complementary error function, for x of any sign. */
export function marketingErfc(x: number): number {
  if (Number.isNaN(x)) return Number.NaN;
  if (x < 0) return 2 - marketingErfc(-x);
  return x < 2.5 ? 1 - erfSeries(x) : erfcFraction(x);
}

/** P(Z <= z) for a standard normal Z. */
export function marketingNormalCdf(z: number): number {
  return 0.5 * marketingErfc(-z / SQRT2);
}

const A = [-39.69683028665376, 220.9460984245205, -275.9285104469687,
  138.357751867269, -30.66479806614716, 2.506628277459239];
const B = [-54.47609879822406, 161.5858368580409, -155.6989798598866,
  66.80131188771972, -13.28068155288572];
const C = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838,
  -2.549732539343734, 4.374664141464968, 2.938163982698783];
const D = [0.007784695709041462, 0.3224671290700398, 2.445134137142996,
  3.754408661907416];
const poly = (k: number[], x: number) => k.reduce((s, c) => s * x + c, 0);

function start(p: number): number {
  if (p < 0.02425) {
    const q = Math.sqrt(-2 * Math.log(p));
    return poly(C, q) / (poly(D, q) * q + 1);
  }
  if (p > 1 - 0.02425) return -start(1 - p);
  const q = p - 0.5;
  const r = q * q;
  return poly(A, r) * q / (poly(B, r) * r + 1);
}

/** The z with P(Z <= z) = p, or NaN when p is not strictly between 0
 * and 1. */
export function marketingNormalQuantile(p: number): number {
  if (!(p > 0 && p < 1)) return Number.NaN;
  let x = start(p);
  for (let i = 0; i < 3; i++) {
    const err = marketingNormalCdf(x) - p;
    const pdf = Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
    x -= err / pdf;
  }
  return x;
}
