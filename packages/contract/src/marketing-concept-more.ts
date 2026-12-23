// The client likes none of the five concepts and asks for one more set
// (LEDGER 4rf): made once for an order, never a revision round. Written
// once for each job; a second ask is a refusal. The request itself is
// also filed as a client request, so the flow picks it up.
import { z } from "zod";
import { MARKETING_RUNAWAY_CHARS, Timestamp, text }
  from "./primitives";
import { MarketingClientId } from "./marketing-product-ids";
import { MarketingJobNumber } from "./marketing-product-job";

export const MarketingConceptMore = z.strictObject({
  client: MarketingClientId,
  jobNumber: MarketingJobNumber,
  by: z.strictObject({ name: text(1, 80), role: z.literal("client") }),
  /** What they did not like, in their own words (may be empty). */
  why: z.string().max(MARKETING_RUNAWAY_CHARS),
  /** The version of the previews they had seen: the new set is a later
   * one. */
  seenVersion: z.number().int().min(1),
  /** Always false: the extra set is not a revision round (4rf, 4qr). */
  countsAsRevision: z.literal(false),
  at: Timestamp,
});
export type MarketingConceptMore = z.infer<typeof MarketingConceptMore>;

/** The key: one for each job. */
export const marketingConceptMoreKey = (r: { jobNumber: string }) =>
  r.jobNumber;

/** What the client did with one set of ideas: picked one, or asked for
 * new ones. Written once for a set, so the two never both stand. */
export const MarketingConceptTurn = z.strictObject({
  client: MarketingClientId,
  jobNumber: MarketingJobNumber,
  setVersion: z.number().int().min(0),
  act: z.enum(["pick", "more"]),
  at: Timestamp,
});
export type MarketingConceptTurn = z.infer<typeof MarketingConceptTurn>;

export const marketingConceptTurnKey = (r: { jobNumber: string;
  setVersion: number }) => `${r.jobNumber}/${r.setVersion}`;
