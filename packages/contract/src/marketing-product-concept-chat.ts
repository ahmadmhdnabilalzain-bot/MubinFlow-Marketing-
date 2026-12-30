// The concept chat and the adjustments it files (LEDGER 4rq). After the
// client sees the five concepts (and, once, a second five) it talks to
// the account manager: if it hesitates or asks for more, the agent asks
// what is missing, names the closest concept and the exact change, and
// files that one adjustment only after the client says yes. There is no
// third set. The record is the product-side form of the order file's
// `concept-adjust` amendment (kind, action "change", name = concept id,
// to = the change).
import { z } from "zod";
import { MarketingAnswersTo } from "./marketing-intake-chat";
import { Timestamp, text } from "./primitives";
import { MarketingClientId } from "./marketing-product-ids";
import { MarketingJobNumber } from "./marketing-product-job";
import { MARKETING_RUNAWAY_ITEMS, boundedText }
  from "./marketing-bounds";

const Say = z.strictObject({ from: z.enum(["client", "agent"]),
  text: text(1, 4000), at: Timestamp, 
  ids: MarketingAnswersTo, answers: MarketingAnswersTo });

/** The chat about the concepts. Key: the job. `pending` is the one
 * adjustment the agent last said back and the client has not yet
 * confirmed. */
export const MarketingConceptChat = z.strictObject({
  client: MarketingClientId,
  jobNumber: MarketingJobNumber,
  turns: z.array(Say).max(MARKETING_RUNAWAY_ITEMS),
  pending: z.strictObject({ concept: text(1, 60), change: text(1, 600),
    at: Timestamp }).optional(),
  notice: text(1, 1200).optional(),
  /** Times in a row the seat gave no answer; absent once it has. */
  silences: z.number().int().min(1).optional(),
});
export type MarketingConceptChat = z.infer<typeof MarketingConceptChat>;

/** An adjustment of one concept, filed after the client's yes. It
 * keeps the concept's id; it is not a revision round. */
export const MarketingConceptAdjustment = z.strictObject({
  client: MarketingClientId,
  jobNumber: MarketingJobNumber,
  n: z.number().int().min(1),
  kind: z.literal("concept-adjust"),
  concept: text(1, 60),
  change: text(1, 600),
  /** The client's own words that confirmed it. */
  said: text(1, 4000),
  by: z.strictObject({ kind: z.literal("client"), id: boundedText(1, 80,
    "id") }),
  at: Timestamp,
  /** When what this files was said back: one filing for one. */
  askedAt: Timestamp.optional(),
});
export type MarketingConceptAdjustment =
  z.infer<typeof MarketingConceptAdjustment>;

/** The key of an adjustment: the job and its number. */
export const marketingConceptAdjustKey = (r: MarketingConceptAdjustment) =>
  `${r.jobNumber}/${String(r.n).padStart(3, "0")}`;
