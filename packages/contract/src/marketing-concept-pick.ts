// The client's own pick of a website concept (LEDGER 4qp, 4qu, 4qv):
// made in the app, not by anyone on our side. It is the same record
// as the order file's pick (`tools/lib/step-loop.mjs` pickProblems:
// the pick, the order with the pick first, the comments, who and
// when), with the actor `client`. Written once; a second pick is a
// refusal, never a change.
import { z } from "zod";
import { MARKETING_RUNAWAY_CHARS, Timestamp, text }
  from "./primitives";
import { MarketingClientId, MarketingStepId } from
  "./marketing-product-ids";
import { MarketingJobNumber } from "./marketing-product-job";

/** How many concept pictures a website order shows. */
export const MARKETING_PICK_MAX = 5;

export const MarketingConceptPick = z.strictObject({
  client: MarketingClientId,
  jobNumber: MarketingJobNumber,
  /** The concept picked: what every later step builds. */
  pick: MarketingStepId,
  /** The sha256 of the picture picked: only that file is shown so. */
  print: z.string().regex(/^[0-9a-f]{64}$/).optional(),
  /** Every concept shown, the pick first. */
  // bound: rule: 4ku, the pick is among five concepts
  order: z.array(MarketingStepId).min(1).max(MARKETING_PICK_MAX),
  /** What the client liked, in their own words (may be empty). */
  comments: z.string().max(MARKETING_RUNAWAY_CHARS),
  by: z.strictObject({ name: text(1, 80),
    role: z.enum(["client", "owner"]) }),
  /** When the pick was first made, and when it locks. For websites the
   * same moment (LEDGER 4yc: no change window) and work starts at once;
   * the logo order keeps 4rn's five minutes. */
  firstAt: Timestamp,
  lockedAt: Timestamp,
  /** How many times the pick was changed. */
  changes: z.number().int().min(0),
  /** When this pick was made (the first, or the last change). */
  at: Timestamp,
}).superRefine((r, ctx) => {
  if (r.order[0] !== r.pick) {
    ctx.addIssue({ code: "custom", path: ["order"],
      message: "the pick is first in the order" });
  }
  if (new Set(r.order).size !== r.order.length) {
    ctx.addIssue({ code: "custom", path: ["order"],
      message: "a concept is in the order once" });
  }
});
export type MarketingConceptPick = z.infer<typeof MarketingConceptPick>;

/** The key: one pick for each job. */
export const marketingConceptPickKey = (r: { jobNumber: string }) =>
  r.jobNumber;
