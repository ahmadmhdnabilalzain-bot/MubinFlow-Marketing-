// The cost check, joined: a stated goal rides on the call beside the
// usual input, as `goal`, and is judged before any paid step. A goal
// the evidence says cannot be reached stops the call with its reasons.
import { z } from "zod";
import { marketingRefuse } from "../ports";
import { marketingCheckGoal } from "./intake-guard-cost";

const money = z.number().positive().finite();
const GoalIn = z.strictObject({
  budget: money, goalResults: money,
  costPerResult: z.strictObject({ low: money, mid: money, high: money })
    .optional(),
  economics: z.strictObject({ price: money, margin: money,
    closeRate: money }).partial({ closeRate: true })
    .optional(),
});

/** Splits `goal` off the input and judges it. `rest` is the input
 * without it; `stop` is the refusal when the goal fails, else null. */
export function marketingJoinGoal(input: unknown) {
  if (input === null || typeof input !== "object" || Array.isArray(input)
    || !("goal" in input)) return { rest: input, stop: null };
  const { goal, ...rest } = input as { goal?: unknown };
  const g = GoalIn.safeParse(goal);
  if (!g.success) {
    return { rest, stop: marketingRefuse("bad-input" as const,
      "the stated goal is not a budget and a number of results") };
  }
  const { costPerResult, economics, ...head } = g.data;
  const c = marketingCheckGoal({ ...head,
    ...(costPerResult ? { costPerResult } : {}),
    ...(economics ? { economics: { price: economics.price,
      margin: economics.margin, ...(economics.closeRate !== undefined
        ? { closeRate: economics.closeRate } : {}) } } : {}) });
  if (!c.ok) return { rest, stop: marketingRefuse(
    "bad-input" as const, c.message) };
  return { rest, stop: c.flagged ? marketingRefuse("bad-input" as const,
    `nothing was done: ${c.reasons.join("; ")}`) : null };
}
