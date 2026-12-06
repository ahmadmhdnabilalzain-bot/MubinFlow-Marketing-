import { z } from "zod";
import { MarketingCallbackKind } from "@payroll/contract";

/** The cadences of a document that starts by itself, each period. */
export const MARKETING_SELF_STARTING = [
  "once", "monthly", "weekly", "quarterly",
] as const;

/** The cadences of a document that starts only from a trigger. */
export const MARKETING_TRIGGERED = [
  "on-event", "per-campaign", "per-piece",
] as const;

// contract: missing. The kinds of event that may call a document into
// being belong in the contract; the call-back kinds are the platforms'
// own, and a client's request is the one more the product knows.
/** The events a trigger may name. */
export const MARKETING_EVENT_KINDS: readonly string[] = [
  ...MarketingCallbackKind.options, "client-request",
];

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
  key: z.string().min(1).max(80),
  period: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
  from: MarketingTriggerFrom,
});
/** A trigger. */
export type MarketingTrigger = z.infer<typeof MarketingTrigger>;
