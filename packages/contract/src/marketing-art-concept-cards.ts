// The card path's written record (LEDGER 4yg, 4yn), filed as a job
// document: `concept-cards`, the written cards and which are shown. The
// pictures are `card-preview`. The client's pick closes both. Costs,
// faults and seats stay internal: a client page takes the card's words
// and picture only.
import { z } from "zod";
import { text } from "./primitives";
import { marketingTable } from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { MarketingStepId } from "./marketing-product-ids";
import { boundedText } from "./marketing-bounds";

const Money = z.number().min(0);
const Words = text(1, 2000);

/** One kept card: its gate score and its slots filled. */
const Kept = z.strictObject({
  id: MarketingStepId, lens: boundedText(1, 40, "id"), total: z.number().int(),
  scores: z.record(z.string(), z.unknown()),
  /** The writer call that drafted it (LEDGER 4tz); internal. */
  planCallId: boundedText(1, 80, "id").optional(),
  filled: z.strictObject({
    id: MarketingStepId, lens: boundedText(1, 40, "id"), idea: Words,
    firstScreen: Words, headline: text(1, 200), lead: Words, look: Words,
    motion: Words, sectorPattern: Words,
    /** Beside the seven fields (LEDGER 4qg, 5af, 5ag, 5bb). */
    // studyLines: on filed records only, so they replay; none asked now
  reaches: Words.optional(), studyLines: Words.optional(),
    phone: Words.optional(), carries: Words.optional(),
    /** How the card's own idea is best made (LEDGER 5bt). */
    suits: z.enum(["live-3d", "film", "made-3d"]).optional(),
    headlineAr: text(1, 200).optional(), leadAr: Words.optional(),
  }),
});

const Dropped = z.array(z.looseObject({ id: boundedText(1, 40, "id") }));

export const MarketingConceptCardsBody = z.strictObject({
  mode: z.enum(["paid", "rehearsal"]),
  rounds: z.number().int().min(1),
  seats: z.array(z.looseObject({ lens: boundedText(1, 40, "id") })),
  drafted: z.number().int().min(0),
  gateDropped: Dropped,
  readerDropped: Dropped,
  /** Below the pass mark or the same as another (4uc, 4rf); internal. */
  judgeDropped: Dropped.optional(),
  /** Each card as it stood before and after the review (4ty); internal. */
  adjusted: z.array(z.looseObject({ id: boundedText(1, 40, "id") }))
    .optional(),
  /** A card that fell after the review and the one in its place. */
  replaced: z.array(z.looseObject({ out: boundedText(1, 40, "id") }))
    .optional(),
  /** The rule reader's record per card (LEDGER 5br); internal. */
  ruleReads: z.record(z.string(), z.looseObject({ status:
    z.enum(["clear", "blocked", "set-aside"]) })).optional(),
  costUsd: Money,
  sheetBytes: z.number().int().min(0),
  status: z.enum(["ready", "held"]),
  reasons: z.array(text(1, 2000)),
  kept: marketingTable(Kept, { min: 0 }),
  shown: z.array(MarketingStepId),
  spare: MarketingStepId.nullish(),
  /** How often each part was asked afresh; internal. */
  asked: z.record(z.string(), z.number().int().min(0)).optional(),
  at: z.iso.datetime(),
});
export type MarketingConceptCardsBody =
  z.infer<typeof MarketingConceptCardsBody>;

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

export const MARKETING_CONCEPT_CARDS_SECTIONS = {
  "Cards": "kept",
} as const;
export const MARKETING_CONCEPT_CARDS_HEADER = ["mode", "rounds", "seats",
  "drafted", "gateDropped", "readerDropped", "judgeDropped", "adjusted",
  "replaced", "ruleReads", "costUsd", "sheetBytes",
  "status", "reasons", "shown", "spare", "asked", "at"] as const;
