// Test statistics for an ad or page test with two groups and a yes or
// no result (a lead, a booking): sample size, the smallest effect a
// sample can find, and the verdict on a result. The formulae are the
// pack's (skills/measurement/test-statistics.md, verified
// 2026-12-06): n per group = (z_alpha/2 + z_power)^2 x [p1(1-p1) +
// p2(1-p2)] / (p1-p2)^2, unpooled variances, two-sided; the verdict
// uses the pooled z test (NIST), and the interval the unpooled normal
// form. The z values are the quantiles rounded to four places
// (1.9600, 0.8416, 1.2816), as the pack quotes them.
import { z } from "zod";
import { marketingNormalCdf, marketingNormalQuantile }
  from "./admath-normal";
import { am2, amRead, amRefuse } from "./admath-input";
import type { MarketingAdMathRefusal } from "./admath-input";

const rate = z.number().gt(0).lt(1);
const Design = z.strictObject({
  alpha: z.number().gt(0).lt(0.5).default(0.05),
  power: z.number().gt(0.5).lt(1).default(0.8),
});
const zOf = (p: number) => Math.round(marketingNormalQuantile(p) * 1e4)
  / 1e4;
const zSum = (d: { alpha: number; power: number }) =>
  zOf(1 - d.alpha / 2) + zOf(d.power);
const variance = (p1: number, p2: number) => p1 * (1 - p1) + p2 * (1 - p2);

const SizeIn = Design.extend({
  baseline: rate,
  /** The rate the change must reach to be worth it, or the lift. */
  target: rate.optional(),
  relativeLift: z.number().gt(0).optional(),
  /** Visitors (or clicks) a week, both groups together. */
  perWeek: z.number().positive().optional(),
}).refine((v) => (v.target === undefined) !== (v.relativeLift === undefined),
{ message: "give the target rate or the relative lift, not both" });

/** The size of a test. */
export type MarketingSampleSize = {
  ok: true; perGroup: number; total: number; exactPerGroup: number;
  target: number; delta: number; weeks: number | null; workings: string[];
};

/** Visitors needed in each of two equal groups to find the change. */
export function marketingSampleSize(input: unknown):
  MarketingSampleSize | MarketingAdMathRefusal {
  const r = amRead(SizeIn, input);
  if (!r.ok) return r;
  const i = r.data;
  const target = i.target ?? i.baseline * (1 + (i.relativeLift as number));
  if (target >= 1 || target === i.baseline) {
    return amRefuse("cannot-compute", "the target rate must differ "
      + "from the baseline and stay under 100 percent");
  }
  const delta = Math.abs(target - i.baseline);
  const exact = zSum(i) ** 2 * variance(i.baseline, target) / delta ** 2;
  const perGroup = Math.ceil(exact - 1e-9);
  return { ok: true, perGroup, total: 2 * perGroup, exactPerGroup: exact,
    target, delta,
    weeks: i.perWeek === undefined ? null
      : Math.ceil(2 * perGroup / i.perWeek),
    workings: [`(${zOf(1 - i.alpha / 2)} + ${zOf(i.power)})^2 = `
      + am2(zSum(i) ** 2),
    `n = ${am2(zSum(i) ** 2)} x ${am2(variance(i.baseline, target) * 1e4)
    }e-4 / ${am2(delta ** 2 * 1e4)}e-4 = ${am2(exact)}, rounded up`] };
}

const MdeIn = Design.extend({ baseline: rate,
  perGroup: z.number().int().min(2) });

function mdeAt(p1: number, n: number, zs: number): number {
  let lo = 0;
  let hi = 1 - p1 - 1e-12;
  for (let k = 0; k < 200; k++) {
    const mid = (lo + hi) / 2;
    const need = zs ** 2 * variance(p1, p1 + mid) / mid ** 2;
    if (need > n) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

/** The smallest rise over the baseline that groups of `perGroup`
 * can find at the design's significance and power. */
export function marketingMde(input: unknown):
  { ok: true; absolute: number; relative: number; target: number }
  | MarketingAdMathRefusal {
  const r = amRead(MdeIn, input);
  if (!r.ok) return r;
  const i = r.data;
  const top = 1 - i.baseline - 1e-9;
  const need = zSum(i) ** 2 * variance(i.baseline, i.baseline + top)
    / top ** 2;
  if (need > i.perGroup) {
    return amRefuse("cannot-compute", "the groups are too small to "
      + "find any rise from this baseline");
  }
  const d = mdeAt(i.baseline, i.perGroup, zSum(i));
  return { ok: true, absolute: d, relative: d / i.baseline,
    target: i.baseline + d };
}

const Group = z.strictObject({ n: z.number().int().positive(),
  events: z.number().int().min(0) })
  .refine((g) => g.events <= g.n, { message: "events exceed the group" });
const ResultIn = z.strictObject({ a: Group, b: Group,
  alpha: z.number().gt(0).lt(0.5).default(0.05) });

/** The verdict on a finished test. */
export type MarketingSignificance = {
  ok: true; rateA: number; rateB: number; difference: number;
  relativeLift: number | null; interval: [number, number]; z: number;
  p: number; significant: boolean; reading: string;
};

/** Is the difference between two groups more than chance would give?
 * Refused when a group has under ten events or under ten non-events:
 * the normal method does not hold there. */
export function marketingSignificance(input: unknown):
  MarketingSignificance | MarketingAdMathRefusal {
  const r = amRead(ResultIn, input);
  if (!r.ok) return r;
  const { a, b, alpha } = r.data;
  if ([a, b].some((g) => g.events < 10 || g.n - g.events < 10)) {
    return amRefuse("too-few-events", "a group has under 10 events or "
      + "under 10 non-events: use an exact method or do not infer");
  }
  const pa = a.events / a.n;
  const pb = b.events / b.n;
  const pool = (a.events + b.events) / (a.n + b.n);
  const seP = Math.sqrt(pool * (1 - pool) * (1 / a.n + 1 / b.n));
  const seU = Math.sqrt(pa * (1 - pa) / a.n + pb * (1 - pb) / b.n);
  const zs = (pb - pa) / seP;
  const p = 2 * (1 - marketingNormalCdf(Math.abs(zs)));
  const half = zOf(1 - alpha / 2) * seU;
  const sig = p < alpha;
  return { ok: true, rateA: pa, rateB: pb, difference: pb - pa,
    relativeLift: pa > 0 ? (pb - pa) / pa : null,
    interval: [pb - pa - half, pb - pa + half], z: zs, p,
    significant: sig, reading: sig ? "the difference is unlikely to be "
      + "chance at this level; read the interval for how big it may be"
      : "no clear winner yet: the data fit anything inside the interval" };
}
