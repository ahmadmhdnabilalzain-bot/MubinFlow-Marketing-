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

/** A sentence, whole or in the lines of the 80-column rule. */
const Words = z.union([
  // bound: rule: one sentence of a line, under the 80-column file rule
z.string().min(1).max(300),
  z.array(z.string().min(1).max(80)).min(1).transform((l) => l.join(" "))]);

/** How a line closes: `fact` never by a bare yes or no, `consent` is a
 * yes to words shown, `taste` may be left to us, `record` is kept in
 * its own record (references, assets, deliverables). */
export const MARKETING_LINE_ANSWERS = ["fact", "consent", "taste",
  "record"] as const;

export const MARKETING_INTAKE_LINE = {
  /** What the line is, in a line of English. */
  what: Words,
  /** The later steps that use it, as "<service>/<step>" (all: every
   * service). */
  // bound: id: a step name, "<service>/<step>"
  usedBy: z.array(z.string().min(1).max(80)).min(1),
  answer: z.enum(MARKETING_LINE_ANSWERS),
  /** Where it can be read first. */
  readFrom: z.array(MarketingIntakeSource),
  /** What counts as in hand: a bare yes or no never does for a fact. */
  inHand: Words,
  /** The only reason it may be left out; absent: always needed. */
  notNeeded: Words.optional(),
  /** The lines that open again when the client changes this one. */
  // bound: id: a line id
  touches: z.array(z.string().min(1).max(40)).optional(),
  /** The client's own yes is needed, even when it was read. */
  ownYes: z.boolean(),
} as const;
