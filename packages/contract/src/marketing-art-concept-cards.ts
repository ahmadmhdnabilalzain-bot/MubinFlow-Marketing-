// The card path's two records (LEDGER 4yg, 4yh, 4yn), filed as job
// documents: `concept-cards`, the written cards and which are shown, and
// `card-preview`, the first screen of each shown card. The code gates
// are their sign-off. Costs, faults and seats stay internal: a client
// page takes the card's words and picture only.
import { z } from "zod";
import { text } from "./primitives";
import { marketingTable } from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { MarketingStepId } from "./marketing-product-ids";

const Money = z.number().min(0);
const Words = text(1, 2000);

/** One kept card: its gate score and its slots filled. */
const Kept = z.strictObject({
  id: MarketingStepId, lens: text(1, 40), total: z.number().int(),
  scores: z.record(z.string(), z.unknown()),
  filled: z.strictObject({
    id: MarketingStepId, lens: text(1, 40), idea: Words,
    firstScreen: Words, headline: text(1, 200), lead: Words, look: Words,
    motion: Words, sectorPattern: Words,
  }),
});

const Dropped = z.array(z.looseObject({ id: text(1, 40) })).max(60);

export const MarketingConceptCardsBody = z.strictObject({
  mode: z.enum(["paid", "rehearsal"]),
  rounds: z.number().int().min(1),
  seats: z.array(z.looseObject({ lens: text(1, 40) })).max(20),
  drafted: z.number().int().min(0),
  gateDropped: Dropped,
  readerDropped: Dropped,
  costUsd: Money,
  sheetBytes: z.number().int().min(0),
  status: z.enum(["ready", "held"]),
  reasons: z.array(text(1, 2000)).max(80),
  kept: marketingTable(Kept, { min: 0 }),
  shown: z.array(MarketingStepId).max(5),
  spare: MarketingStepId.nullish(),
  at: z.iso.datetime(),
});
export type MarketingConceptCardsBody =
  z.infer<typeof MarketingConceptCardsBody>;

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

/** A ready set shows only cards it kept, and at least one. */
export function marketingConceptCardsProblems(
  b: MarketingConceptCardsBody): string[] {
  const kept = new Set(b.kept.map((k) => k.id));
  const out = b.shown.filter((id) => !kept.has(id))
    .map((id) => `${id}: shown but not kept`);
  if (b.status === "ready" && b.shown.length === 0) {
    out.push("a ready set shows at least one card");
  }
  return out;
}

export const MarketingConceptCardsDoc = marketingArtifact(
  "concept-cards", MarketingConceptCardsBody,
).superRefine((doc, ctx) => {
  for (const message of marketingConceptCardsProblems(doc.body)) {
    ctx.addIssue({ code: "custom", path: ["body", "shown"], message });
  }
});

export const MarketingCardPreview = marketingArtifact(
  "card-preview", MarketingCardPreviewBody,
);

export const MARKETING_CONCEPT_CARDS_SECTIONS = {
  "Cards": "kept",
} as const;
export const MARKETING_CONCEPT_CARDS_HEADER = ["mode", "rounds", "seats",
  "drafted", "gateDropped", "readerDropped", "costUsd", "sheetBytes",
  "status", "reasons", "shown", "spare", "at"] as const;
export const MARKETING_CARD_PREVIEW_SECTIONS = {
  "Pictures": "cards",
} as const;
export const MARKETING_CARD_PREVIEW_HEADER =
  ["passed", "total", "costUsd", "at"] as const;
