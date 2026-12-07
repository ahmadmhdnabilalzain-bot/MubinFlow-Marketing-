// The thirteenth tool: `targets_project`, the rows a tier aims at,
// projected by the engine from inputs the host gathers itself. Who may
// call it, and the shape of the ask, are data here.
import { z } from "zod";
import { IsoDate } from "./primitives";
import { MarketingPublicHandle, MarketingPublicPostKind }
  from "./marketing-public-figures";
import { MarketingClientId, MarketingPlatformId }
  from "./marketing-product-ids";

/** The roles that may call `targets_project`. */
export const MARKETING_TARGETS_CALLERS = ["performance-lead",
  "marketing-analyst"] as const;

const handle = z.string().trim().toLowerCase()
  .transform((h) => h.replace(/^@/, "")).pipe(MarketingPublicHandle);

/** One tier's plan: the posts a week by kind and the monthly sum put
 * behind posts. Nothing else is asked: the host reads the rest. */
export const MarketingTargetsProjectInput = z.strictObject({
  client: MarketingClientId,
  platform: MarketingPlatformId,
  tier: z.enum(["lean", "standard", "ambitious"]),
  postsPerWeek: z.array(z.strictObject({
    kind: MarketingPublicPostKind,
    perWeek: z.number().min(0).max(70),
  })).min(1).max(7),
  /** AED a month put behind posts; nought for none. */
  boostingAed: z.number().min(0).max(10_000_000),
  /** Handles of leaders on the same platform, read first with
   * `public_read`; used only where the client has no reading. */
  leaders: z.array(handle).max(8).optional(),
  /** The day the targets start; the task's day if unset. */
  startsOn: IsoDate.optional(),
}).superRefine((v, ctx) => {
  const kinds = v.postsPerWeek.map((p) => p.kind);
  if (new Set(kinds).size !== kinds.length) {
    ctx.addIssue({ code: "custom", path: ["postsPerWeek"],
      message: "one entry for each kind" });
  }
});
export type MarketingTargetsProjectInput =
  z.infer<typeof MarketingTargetsProjectInput>;
