// The taste score sheet as a record: one sheet per piece, filled by a
// scorer who is not the maker. Source: skills/taste/score-sheet.md
// (read 2026-12-10). The pass mark and the total are not stored here;
// the engine computes them from the lines (taste-score.ts).
import { z } from "zod";
import { MarketingAgentId } from "./marketing-org";
import { MARKETING_RUNAWAY_CHARS, IsoDate }
  from "./primitives";

/** The twelve lines of the sheet, in the sheet's own order. */
export const TASTE_LINES = [
  "idea", "ownable", "beats-benchmark", "words", "arabic", "design",
  "picture", "film-edit", "colour", "sound-voice", "gulf-truth",
  "fit-rules",
] as const;
export const TasteLineId = z.enum(TASTE_LINES);
export type TasteLineId = z.infer<typeof TasteLineId>;

/** What a piece is for: the pass mark depends on it. */
export const TASTE_PURPOSES = ["handoff", "pitch"] as const;
export const TasteMedium = z.enum([
  "idea", "copy-en", "copy-ar", "post", "design", "picture", "film",
  "sound", "mixed",
]);

const Prose = z.string().trim().min(1).max(MARKETING_RUNAWAY_CHARS);

/** One scored line: 0 to 3, not applicable, or not measured. */
export const TasteLine = z.discriminatedUnion("result", [
  z.strictObject({ line: TasteLineId, result: z.literal("scored"),
    score: z.number().int().min(0).max(3),
    evidence: Prose.optional() }),
  z.strictObject({ line: TasteLineId, result: z.literal("n/a"),
    reason: Prose.optional() }),
  z.strictObject({ line: TasteLineId, result: z.literal("unverified"),
    reason: Prose }),
]);
export type TasteLine = z.infer<typeof TasteLine>;

/** A tell still open, and who owns its fix. */
export const TasteOpenTell = z.strictObject({
  tell: Prose, owner: MarketingAgentId });

/** The sheet. Agent ids are the contract's; independence is checked by
 * the engine after normalising the ids. */
export const TasteScoreSheet = z.strictObject({
  // bound: id
  pieceId: z.string().trim().min(1).max(120),
  medium: TasteMedium,
  purpose: z.enum(TASTE_PURPOSES),
  date: IsoDate,
  scorer: MarketingAgentId,
  makers: z.array(MarketingAgentId).min(1),
  editors: z.array(MarketingAgentId).default([]),
  blindFirst: z.boolean(),
  benchmarkParagraph: z.string().trim().max(MARKETING_RUNAWAY_CHARS).optional(),
  attestedUsageNote: z.string().trim().max(MARKETING_RUNAWAY_CHARS).optional(),
  carriesArabic: z.boolean().default(false),
  lines: z.array(TasteLine).min(1),
  openTells: z.array(TasteOpenTell).default([]),
});
export type TasteScoreSheet = z.infer<typeof TasteScoreSheet>;
