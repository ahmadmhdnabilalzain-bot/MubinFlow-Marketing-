import { z } from "zod";
import { text } from "./primitives";
import { marketingProse, marketingTable } from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { marketingAlternatives } from "./marketing-alternatives";
import { requireBuiltFrom } from "./marketing-attention-case";
import { boundedText } from "./marketing-bounds";

const Shot = z.strictObject({
  shot: text(1, 40),
  work: marketingProse(400),
  beforeRef: boundedText(1, 160, "id"),
  afterRef: boundedText(1, 160, "id"),
});

/** The body of a composite pass, one key per template section. */
export const MarketingCompositePassBody = z.strictObject({
  shots: marketingTable(Shot, { min: 1 }),
  rejected: marketingAlternatives(text(1, 40)),
});
export type MarketingCompositePassBody =
  z.infer<typeof MarketingCompositePassBody>;

/** The whole composite pass: frame and body. */
export const MarketingCompositePass = marketingArtifact(
  "composite-pass", MarketingCompositePassBody,
).superRefine((doc, ctx) => {
  const ids = doc.body.shots.map((s) => s.shot);
  ids.forEach((id, i) => {
    if (ids.indexOf(id) !== i) {
      ctx.addIssue({ code: "custom", path: ["body", "shots", i, "shot"],
        message: `shot ${id} is composited once` });
    }
  });
  const shown = new Set(ids);
  doc.body.rejected.forEach((r, i) => r.covers.forEach((id, j) => {
    if (!shown.has(id)) {
      ctx.addIssue({ code: "custom",
        path: ["body", "rejected", i, "covers", j],
        message: `${id} is not a shot of this pass` });
    }
  }));
  requireBuiltFrom(doc, ctx, ["rough-cut"], "a composite pass");
});
export type MarketingCompositePass = z.infer<typeof MarketingCompositePass>;

/** Template heading -> body key. */
export const MARKETING_COMPOSITE_PASS_SECTIONS = {
  "Shots": "shots",
  "Alternatives rejected": "rejected",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_COMPOSITE_PASS_HEADER = [] as const;
