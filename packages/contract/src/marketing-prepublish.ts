// The record of the pre-publish gate: what was asked of one slot,
// and what the gate found. The agent's own claim of "checked" is not
// trusted; the gate computes the findings from the slot's records.
import { z } from "zod";
import { text } from "./primitives";
import { MarketingPlatform } from "./marketing-fields-b4b";
import { boundedText } from "./marketing-bounds";

const Iso = z.iso.datetime({ offset: true });

/** One asset of a slot: a picture, film or carousel card. */
export const MarketingPrepublishAsset = z.strictObject({
  id: boundedText(1, 80, "id"),
  kind: z.enum(["picture", "film", "audio"]),
  // bound: platform: X alt text
  altText: z.string().max(1000).optional(),
});

/** The final check mark: who recorded it, when, and on which text. */
export const MarketingPrepublishMark = z.strictObject({
  recordedAt: Iso,
  by: text(1, 80),
  /** A hash of the piece as it was checked; a later edit voids it. */
  contentHash: boundedText(8, 128, "id"),
});

/** One slot offered for release. */
export const MarketingPrepublishSlot = z.strictObject({
  id: boundedText(1, 40, "id"),
  platform: MarketingPlatform,
  dueAt: Iso,
  contentHash: boundedText(8, 128, "id"),
  aiMade: z.boolean(),
  /** Whether the platform's own AI label is set on the post. */
  aiLabelSet: z.boolean(),
  assets: z.array(MarketingPrepublishAsset).min(1),
  mark: MarketingPrepublishMark.optional(),
});
export type MarketingPrepublishSlot =
  z.infer<typeof MarketingPrepublishSlot>;

/** What the plan allows: the pieces and the days the budget holds. */
export const MarketingPrepublishSizing = z.strictObject({
  periodStart: z.iso.date(),
  days: z.number().int().min(1).max(366),
  askedPieces: z.number().int().min(0),
});

/** One reason a slot is held back. */
export const MarketingPrepublishFinding = z.strictObject({
  code: z.enum(["ai-label", "alt-text", "outside-sizing", "no-mark",
    "stale-mark", "late-mark"]),
  slot: text(1, 40),
  message: text(1, 400),
});

/** The gate's answer for one slot. */
export const MarketingPrepublishResult = z.strictObject({
  slot: text(1, 40),
  clear: z.boolean(),
  findings: z.array(MarketingPrepublishFinding),
  /** The wording of the rule: never a claim of acceptance. */
  basis: z.literal("within the rules we hold"),
});
export type MarketingPrepublishResult =
  z.infer<typeof MarketingPrepublishResult>;
export type MarketingPrepublishSizing =
  z.infer<typeof MarketingPrepublishSizing>;
export type MarketingPrepublishFinding =
  z.infer<typeof MarketingPrepublishFinding>;
