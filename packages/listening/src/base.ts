// The base of a figure: what it was counted over. Every figure this
// package returns is a `Figure`, so a number never travels alone.
// Rules: skills/social-listening (SKILL.md step 3, reading-results.md,
// query-testing.md, sentiment-pass-line.md), read 2026-12-10. The
// pass lines are the pack's own judgement, held as data below.
import { z } from "zod";

export const BaseSchema = z.object({
  /** How many items the figure was counted over. */
  n: z.number().int().nonnegative(),
  /** The frozen version of the query that collected the items. */
  queryVersion: z.string().min(1),
  /** First and last day of the period, ISO dates. */
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  /** The tool or source, so shares are never compared across tools. */
  source: z.string().min(1),
  /** Language or stratum mix, for example { ar: 120, en: 80 }. */
  mix: z.record(z.string(), z.number().int().nonnegative()),
}).refine((b) => b.from <= b.to, "period ends before it starts");

export type Base = z.infer<typeof BaseSchema>;

/** A number with the base it stands on. */
export type Figure = { value: number; base: Base };

export function figure(value: number, base: Base): Figure {
  return { value, base };
}

/** Words for a report: the figure, its base and its query version. */
export function describe(f: Figure, unit = "points"): string {
  const b = f.base;
  const v = unit === "share" ? `${(f.value * 100).toFixed(1)}%`
    : `${f.value}`;
  return `${v} of ${b.n} (query ${b.queryVersion}, ${b.from} to `
    + `${b.to}, ${b.source})`;
}

export const PASS_LINES = {
  queryPrecision: 0.8,
  kappa: 0.6,
  accuracy: 0.75,
  macroF1: 0.7,
  negativeRecall: 0.7,
  conditionalAccuracy: 0.65,
  failNegativeRecall: 0.5,
  strataFloor: 0.6,
  strataMinPosts: 30,
  noiseShare: 0.03,
  noiseBase: 3000,
} as const;
