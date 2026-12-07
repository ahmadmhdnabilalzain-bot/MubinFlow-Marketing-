import { z } from "zod";
import { text } from "./primitives";
import { marketingProse, marketingTable } from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { requireBuiltFrom } from "./marketing-attention-case";

const Shot = z.strictObject({
  shot: text(1, 40),
  work: marketingProse(400),
  beforeRef: text(1, 160),
  afterRef: text(1, 160),
});

/** The body of a composite pass, one key per template section. */
export const MarketingCompositePassBody = z.strictObject({
  shots: marketingTable(Shot, { min: 1 }),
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
  requireBuiltFrom(doc, ctx, ["rough-cut"], "a composite pass");
});
export type MarketingCompositePass = z.infer<typeof MarketingCompositePass>;

/** Template heading -> body key. */
export const MARKETING_COMPOSITE_PASS_SECTIONS = {
  "Shots": "shots",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_COMPOSITE_PASS_HEADER = [] as const;
