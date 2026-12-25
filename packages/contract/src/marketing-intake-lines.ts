// What a line of the intake list carries beside its words (LEDGER 5dq).
// A line is a question entry of org/intake/<service>.json. The intake
// agent's browser reads `readFrom`; the payment door reads the lines.
import { z } from "zod";

/** Where a line can be read before the client is asked. An empty list:
 * only the client knows. */
export const MARKETING_INTAKE_SOURCES = [
  "site-text", "site-look", "site-tech", "social", "google-listing",
  "web-search", "rival-pages", "rival-ads",
] as const;
export const MarketingIntakeSource = z.enum(MARKETING_INTAKE_SOURCES);
export type MarketingIntakeSource = z.infer<typeof MarketingIntakeSource>;

const Words = z.string().min(1).max(300);

export const MARKETING_INTAKE_LINE = {
  /** What the line is, in a line of English. */
  what: Words,
  /** The later steps that use it, as "<service>/<step>". */
  usedBy: z.array(Words).min(1),
  /** Where it can be read first. */
  readFrom: z.array(MarketingIntakeSource),
  /** What counts as in hand: a bare yes or no never does for a fact. */
  inHand: Words,
  /** The only reason it may be left out; absent: always needed. */
  notNeeded: Words.optional(),
  /** The client's own yes is needed, even when it was read. */
  ownYes: z.boolean(),
} as const;
