// The plan checker: redoes the sums of a paid plan and names each one
// that does not add up. It judges arithmetic only: a plan whose sums
// add up may still be a poor plan, and the answer says so.
import {
  MARKETING_RUNAWAY_CHARS, MARKETING_RUNAWAY_ITEMS,
} from "@payroll/contract";
import { z } from "zod";
import { amNonNegative, amPositive, amRead } from "./admath-input";
import type { MarketingAdMathRefusal } from "./admath-input";
import {
  lineChecks, profitCheck, shareChecks, totalChecks,
  type MarketingPlanCheck,
} from "./admath-plan-checks";

const Line = z.strictObject({
  name: z.string().min(1).max(MARKETING_RUNAWAY_CHARS),
  budget: amNonNegative.optional(),
  share: z.number().min(0).max(1).optional(),
  days: z.number().int().positive().optional(),
  dailyBudget: amNonNegative.optional(),
  costPerResult: amPositive.optional(),
  results: amNonNegative.optional(),
  valuePerResult: amNonNegative.optional(),
  revenue: amNonNegative.optional(),
});
const Plan = z.strictObject({
  totalBudget: amNonNegative.optional(),
  lines: z.array(Line).min(1).max(MARKETING_RUNAWAY_ITEMS),
  totalResults: amNonNegative.optional(),
  blendedCostPerResult: amPositive.optional(),
  totalRevenue: amNonNegative.optional(),
  roas: amNonNegative.optional(),
  breakEvenRoas: amPositive.optional(),
  claimsProfitable: z.boolean().optional(),
  tolerance: z.number().min(0).max(0.05).default(0.005),
});
/** A plan, as the checker reads it. */
export type MarketingPlanInput = z.input<typeof Plan>;

/** What the checker found. */
export type MarketingPlanReport = {
  ok: true; checked: number; adds: boolean;
  failing: MarketingPlanCheck[]; checks: MarketingPlanCheck[];
  note: string;
};

const NOTE = "This redoes the plan's sums only. A plan whose sums add "
  + "up may still be a poor plan; no check was made of its figures "
  + "against the client's history.";

/** Redoes every sum the plan's figures allow and names the ones that
 * do not add up (`failing`). With nothing to check it says so: a plan
 * with no checkable sum does not "add up". */
export function marketingCheckPlan(input: unknown):
  MarketingPlanReport | MarketingAdMathRefusal {
  const r = amRead(Plan, input);
  if (!r.ok) return r;
  const p = r.data;
  const rel = p.tolerance;
  const checks = [
    ...p.lines.flatMap((l) => lineChecks(l, rel)),
    ...totalChecks(p, rel), ...shareChecks(p, rel), ...profitCheck(p),
  ];
  const failing = checks.filter((c) => !c.ok);
  return { ok: true, checked: checks.length,
    adds: checks.length > 0 && failing.length === 0, failing, checks,
    note: checks.length === 0
      ? "nothing could be checked: give the figures that tie together. "
        + NOTE : NOTE };
}
