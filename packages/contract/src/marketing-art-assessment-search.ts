import { z } from "zod";
import { text } from "./primitives";
import {
  MARKETING_ASSESSMENT_HEADER as HEADER,
  MARKETING_ASSESSMENT_SECTIONS as SECTIONS,
  MarketingAssessmentBody,
  marketingNoPromise,
} from "./marketing-assessment";
import { marketingProse, marketingTable } from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { MarketingStrand, marketingHasEveryStrand } from "./marketing-strands";

/** One strand: what was checked from outside, what it showed, the ids. */
const StrandRow = z.strictObject({
  strand: MarketingStrand,
  checked: marketingProse(400),
  shown: marketingProse(500),
  findings: z.array(text(1, 40)),
  reportLine: marketingNoPromise(300),
});

const Body = MarketingAssessmentBody.safeExtend({
  strands: marketingTable(StrandRow, { min: 5, max: 5 }),
}).superRefine((b, ctx) => {
  if (!marketingHasEveryStrand(b.strands)) {
    ctx.addIssue({ code: "custom", path: ["strands"],
      message: "one row for each of SEO, GEO, AEO, AIO and SXO" });
  }
  const ids = b.findings.map((f) => f.id);
  b.strands.forEach((s, i) => s.findings.forEach((id, j) => {
    if (!ids.includes(id)) {
      ctx.addIssue({ code: "custom", path: ["strands", i, "findings", j],
        message: `${id} is not a finding` });
    }
  }));
});

/** The whole search assessment: frame and body. */
export const MarketingAssessmentSearch =
  marketingArtifact("assessment-search", Body);
export type MarketingAssessmentSearch =
  z.infer<typeof MarketingAssessmentSearch>;

export const MARKETING_ASSESSMENT_SEARCH_SECTIONS = {
  ...SECTIONS,
  "Strands": "strands",
} as const;
export const MARKETING_ASSESSMENT_SEARCH_HEADER = HEADER;
