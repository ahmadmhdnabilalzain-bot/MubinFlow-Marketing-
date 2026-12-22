import { z } from "zod";
import { text } from "./primitives";
import { marketingTable } from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { requireBuiltFrom } from "./marketing-attention-case";
import { MarketingStepId } from "./marketing-product-ids";
import { boundedText } from "./marketing-bounds";

/** One concept's preview image (LEDGER 4qf, 4qg): the PNG that Nano
 * Banana 3 made from the concept's image prompt, the last round's prompt
 * file, the floor gate's verdict file, and whether the preview passed or
 * the concept is held, and why. The image carries no Arabic; the
 * concept's Arabic headlines are shown beside it as text. A held
 * concept's image is never shown to the owner. */
const Preview = z.strictObject({
  concept: MarketingStepId,
  headline: text(1, 200),
  image: text(1, 200).optional(),
  prompt: text(1, 200).optional(),
  verdict: text(1, 200).optional(),
  outcome: z.enum(["passed", "held", "awaiting-owner"]),
  /** The hard checks that ran on the concept, in plain words. */
  hardChecks: z.array(text(1, 400)).max(40).optional(),
  /** What the owner answered, once the owner has judged it. */
  ownerDecision: z.enum(["pick", "reject", "change"]).optional(),
  reasons: z.array(text(1, 2000)).max(40),
  rounds: z.number().int().min(1).max(4),
  costUsd: z.number().min(0),
});
export type MarketingConceptPreviewRow = z.infer<typeof Preview>;

/** The body of the concept previews, one key per template section; the
 * fingerprint of the concept set they were made for and what they cost
 * are header facts. */
export const MarketingConceptPreviewBody = z.strictObject({
  fingerprint: boundedText(1, 40, "id"),
  costUsd: z.number().min(0),
  previews: marketingTable(Preview, { min: 1 }),
});
export type MarketingConceptPreviewBody =
  z.infer<typeof MarketingConceptPreviewBody>;

/** A preview that passed has its image, its prompt and its verdict; one
 * held has its reasons; a concept has one preview. */
export function marketingConceptPreviewProblems(
  b: MarketingConceptPreviewBody): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const p of b.previews) {
    if (seen.has(p.concept)) out.push(`${p.concept}: two previews`);
    seen.add(p.concept);
    if (p.outcome === "passed" && (p.image === undefined
      || p.prompt === undefined || (p.verdict === undefined
        && p.ownerDecision !== "pick"))) {
      out.push(`${p.concept}: a preview that passed has its image, `
        + "its prompt and its floor verdict");
    }
    if (p.outcome === "awaiting-owner" && (p.image === undefined
      || p.prompt === undefined || (p.hardChecks ?? []).length === 0)) {
      out.push(`${p.concept}: a concept awaiting the owner has its image, `
        + "its prompt and its hard-check results");
    }
    if (p.outcome === "held" && p.reasons.length === 0) {
      out.push(`${p.concept}: a held concept keeps its reasons`);
    }
  }
  return out;
}

/** The whole concept preview: frame and body. */
export const MarketingConceptPreview = marketingArtifact(
  "concept-preview", MarketingConceptPreviewBody,
).superRefine((doc, ctx) => {
  for (const message of marketingConceptPreviewProblems(doc.body)) {
    ctx.addIssue({ code: "custom", path: ["body", "previews"], message });
  }
  requireBuiltFrom(doc, ctx, ["website-concept"], "the concept preview");
});
export type MarketingConceptPreview =
  z.infer<typeof MarketingConceptPreview>;

/** Template heading -> body key. */
export const MARKETING_CONCEPT_PREVIEW_SECTIONS = {
  "Previews": "previews",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_CONCEPT_PREVIEW_HEADER =
  ["fingerprint", "costUsd"] as const;
