import { MarketingPeriod, MARKETING_RUNAWAY_ITEMS } from "@payroll/contract";
import { z } from "zod";

/** The cadences of a document that starts by itself, each period. */
export const MARKETING_SELF_STARTING = [
  "once", "monthly", "weekly", "quarterly",
] as const;

/** The cadences of a document that starts only from a trigger. */
export const MARKETING_TRIGGERED = [
  "on-event", "per-campaign", "per-piece",
] as const;

/** Where a trigger comes from: a released document or a known event. */
export const MarketingTriggerFrom = z.union([
  z.object({ document: z.object({ artifact: z.string(),
    version: z.number().int().min(1) }) }),
  z.object({ event: z.string() }),
]);

/** What calls a document into being: the thing's key (a slot or a
 * piece, a campaign, an event id), its period, and what asked for it.
 * One trigger gives one start. */
export const MarketingTrigger = z.object({
  artifact: z.string(),
  key: z.string().min(1).max(MARKETING_RUNAWAY_ITEMS),
  period: MarketingPeriod,
  from: MarketingTriggerFrom,
  /** The conditions (`whenId`s) the thing the trigger names declares:
   * what a slot of a released calendar says of its piece. They are
   * added to the client's own when the start is judged. */
  conditions: z.array(z.string()).optional(),
});
/** A trigger. */
export type MarketingTrigger = z.infer<typeof MarketingTrigger>;
