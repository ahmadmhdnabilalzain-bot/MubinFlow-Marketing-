import { z } from "zod";
import { IsoDate, Timestamp } from "./primitives";
import {
  MarketingPerson, MarketingRef, marketingProse,
} from "./marketing-fields";
import { MarketingId } from "./marketing-id";
import { MarketingAgentId } from "./marketing-org";
import { MarketingClientId } from "./marketing-product-ids";

/** The id of one choice or one use: a marketing id. */
export const MarketingExpertId = MarketingId;

/** What the choice stands in for: the plan and each piece. */
export const MARKETING_EXPERT_COVERS = ["plan", "piece"] as const;

/** The longest period one choice runs, in days.
 * bound: security: a standing approval must lapse and be given again. */
export const MARKETING_EXPERT_MAX_DAYS = 92;

const DAY = 86_400_000;

/** The client's one plain choice, "let the expert decide", made for a
 * period. It stands as the client's approval of the plan and of each
 * piece, given through the agency's own sign-off chain, inside the
 * limits the engine fixes. The client ends it at any time. */
export const MarketingExpertChoice = z.strictObject({
  id: MarketingExpertId,
  client: MarketingClientId,
  chosenBy: MarketingPerson,
  chosenAt: Timestamp,
  start: IsoDate,
  end: IsoDate,
  status: z.enum(["active", "ended"]),
  endedBy: MarketingPerson.optional(),
  endedAt: Timestamp.optional(),
}).superRefine((c, ctx) => {
  const span = Math.round((Date.parse(c.end) - Date.parse(c.start)) / DAY);
  if (span < 0) {
    ctx.addIssue({ code: "custom", path: ["end"],
      message: "the end is not before the start" });
  } else if (span > MARKETING_EXPERT_MAX_DAYS) {
    ctx.addIssue({ code: "custom", path: ["end"],
      message: `a choice runs ${MARKETING_EXPERT_MAX_DAYS} days at most` });
  }
  if ((c.status === "ended") !== (c.endedAt !== undefined)) {
    ctx.addIssue({ code: "custom", path: ["endedAt"],
      message: "an ended choice says when it ended, and only it" });
  }
});
export type MarketingExpertChoice = z.infer<typeof MarketingExpertChoice>;

/** One step of the chain that stood behind a decision. */
const Step = z.strictObject({
  role: z.enum(["maker", "reviewer", "signer", "approver"]),
  by: MarketingAgentId,
  said: z.enum(["made", "agree", "signed-off", "approved"]),
});

/** One use of the choice: what was decided for the client, by whom
 * in the agency, whose choice it rests on, and why. The client reads
 * this record afterwards. */
export const MarketingExpertUse = z.strictObject({
  id: MarketingExpertId,
  client: MarketingClientId,
  choice: MarketingExpertId,
  /** Whose choice it rests on: copied from the choice. */
  restsOn: MarketingPerson,
  covers: z.enum(MARKETING_EXPERT_COVERS),
  ref: MarketingRef,
  on: IsoDate,
  chain: z.array(Step).min(2),
  why: z.array(marketingProse(300)).min(1),
  givenAs: z.strictObject({
    name: marketingProse(80), role: marketingProse(120), date: IsoDate,
    proof: marketingProse(300) }),
});
export type MarketingExpertUse = z.infer<typeof MarketingExpertUse>;
