// The review switch, the pauses and the level they give.
import { z } from "zod";
import { Timestamp, text } from "./primitives";
import { MarketingClientId, MarketingSigner } from "./marketing-product-ids";

/** A pause by the client owner or the operator; open until it ends. */
export const MarketingPause = z.strictObject({
  by: MarketingSigner,
  at: Timestamp,
  reason: text(1, 300),
  endedAt: Timestamp.optional(),
}).superRefine((p, ctx) => {
  if (p.by.role === "client-member") {
    ctx.addIssue({ code: "custom", path: ["by", "role"],
      message: "the client owner or the operator pauses" });
  }
  if (p.endedAt && Date.parse(p.endedAt) < Date.parse(p.at)) {
    ctx.addIssue({ code: "custom", path: ["endedAt"],
      message: "the end is not before the start" });
  }
});
export type MarketingPause = z.infer<typeof MarketingPause>;

/** The level a switch, a plan and the pauses give (core 1.4). */
export function marketingLevelOf(s: {
  review: "on" | "off";
  planApproved: boolean;
  pauses: { endedAt?: string | undefined }[];
}): 0 | 1 | 2 {
  if (!s.planApproved || s.pauses.some((p) => !p.endedAt)) return 0;
  return s.review === "on" ? 1 : 2;
}

/** The switch, the pauses and the level derived from them. `changed`
 * says what the last change was; the operator may only pause or
 * resume. Key: the client. */
export const MarketingSwitch = z.strictObject({
  client: MarketingClientId,
  review: z.enum(["on", "off"]),
  planApproved: z.boolean(),
  pauses: z.array(MarketingPause),
  level: z.union([z.literal(0), z.literal(1), z.literal(2)]),
  changedBy: MarketingSigner,
  changed: z.enum(["review", "pause", "resume", "plan"]).optional(),
  changedAt: Timestamp,
}).superRefine((s, ctx) => {
  if (s.level !== marketingLevelOf(s)) {
    ctx.addIssue({ code: "custom", path: ["level"],
      message: "the level follows the switch, the plan and the pauses" });
  }
  const pauseOrResume = s.changed === "pause" || s.changed === "resume";
  const allowed = s.changedBy.role === "client-owner"
    || (s.changedBy.role === "operator" && pauseOrResume);
  if (!allowed) {
    ctx.addIssue({ code: "custom", path: ["changedBy", "role"],
      message: "the client owner changes the switch; the operator only "
        + "pauses or resumes" });
  }
});
export type MarketingSwitch = z.infer<typeof MarketingSwitch>;
