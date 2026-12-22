import { z } from "zod";
import { text } from "./primitives";
import {
  MarketingOwner,
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { requireBuiltFrom } from "./marketing-attention-case";
import { boundedText } from "./marketing-bounds";

const PerShot = z.strictObject({
  shot: text(1, 40),
  correction: marketingProse(300),
  gradeRef: boundedText(1, 160, "id"),
});

const Issue = z.strictObject({
  issue: marketingProse(300),
  owner: MarketingOwner,
});

/** The body of a grade pass, one key per template section. */
export const MarketingGradePassBody = z.strictObject({
  engine: text(1, 120),
  look: marketingProse(500),
  perShot: marketingTable(PerShot, { min: 1 }),
  skin: marketingProse(400),
  consistency: marketingSection({
    sheetRef: boundedText(1, 160, "id"),
    result: marketingProse(400),
  }),
  openIssues: marketingOrNotApplicable(marketingTable(Issue, { min: 1 })),
});
export type MarketingGradePassBody = z.infer<typeof MarketingGradePassBody>;

/** The whole grade pass: frame and body. */
export const MarketingGradePass = marketingArtifact(
  "grade-pass", MarketingGradePassBody,
).superRefine((doc, ctx) => {
  const ids = doc.body.perShot.map((s) => s.shot);
  ids.forEach((id, i) => {
    if (ids.indexOf(id) !== i) {
      ctx.addIssue({ code: "custom", path: ["body", "perShot", i, "shot"],
        message: `shot ${id} is graded once` });
    }
  });
  requireBuiltFrom(doc, ctx, ["rough-cut"], "a grade pass");
});
export type MarketingGradePass = z.infer<typeof MarketingGradePass>;

/** Template heading -> body key. */
export const MARKETING_GRADE_PASS_SECTIONS = {
  "Look": "look",
  "Per shot": "perShot",
  "Skin": "skin",
  "Consistency": "consistency",
  "Open issues": "openIssues",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_GRADE_PASS_HEADER = ["engine"] as const;
