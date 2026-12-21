// The card path's picture record (LEDGER 4yh, 4yn): `card-preview`, the
// first screen of each shown card. Costs and reasons stay internal.
import { z } from "zod";
import { text } from "./primitives";
import { marketingTable } from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { MarketingStepId } from "./marketing-product-ids";

const Money = z.number().min(0);

/** One shown card's picture. */
const Picture = z.strictObject({
  card: MarketingStepId, headline: text(1, 200),
  outcome: z.enum(["passed", "held"]),
  reasons: z.array(text(1, 2000)).max(40),
  rounds: z.number().int().min(0),
  costUsd: Money, seconds: z.number().int().min(0),
  /** The picture's reference in the client's file store. */
  image: text(1, 200).optional(),
});
export type MarketingCardPicture = z.infer<typeof Picture>;

export const MarketingCardPreviewBody = z.strictObject({
  passed: z.number().int().min(0),
  total: z.number().int().min(0),
  costUsd: Money,
  cards: marketingTable(Picture, { min: 0 }),
  at: z.iso.datetime(),
});
export type MarketingCardPreviewBody =
  z.infer<typeof MarketingCardPreviewBody>;

export const MarketingCardPreview = marketingArtifact(
  "card-preview", MarketingCardPreviewBody,
);

export const MARKETING_CARD_PREVIEW_SECTIONS = {
  "Pictures": "cards",
} as const;
export const MARKETING_CARD_PREVIEW_HEADER =
  ["passed", "total", "costUsd", "at"] as const;
