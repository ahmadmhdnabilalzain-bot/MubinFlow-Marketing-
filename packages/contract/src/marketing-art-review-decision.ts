import { z } from "zod";
import { IsoDate, Lang, text } from "./primitives";
import {
  marketingOptionalSection,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { MarketingAssetId, MarketingCriterion } from "./marketing-fields-b4a";
import {
  MarketingCriticalFailures,
  MarketingFinalWatch,
  MarketingReleaseScorecard,
  checkReleaseRecord,
} from "./marketing-art-review-decision-release";
import { marketingArtifact } from "./marketing-envelope";
import { MARKETING_ATTENTION_FIELDS } from "./marketing-attention-case";

const Issue = z.strictObject({
  rank: z.number().int().min(1).max(5),
  criterion: MarketingCriterion,
  reason: marketingProse(800),
  evidence: marketingProse(1200),
  changeWanted: marketingProse(1200),
  check: marketingProse(600),
});

const Decision = marketingSection({
  decision: z.enum(["sign-off", "sign-off-with-changes", "decline"]),
  assetId: MarketingAssetId,
  version: z.number().int().min(1),
  placement: text(1, 200),
  language: Lang,
});

const Issues = z.union([
  marketingTable(Issue, { min: 1, max: 5 }),
  z.strictObject({ notApplicable: text(1, 300) }),
]);

const FieldVerdict = z.strictObject({
  field: z.enum(MARKETING_ATTENTION_FIELDS),
  verdict: z.enum(["pass", "fail"]),
  reason: marketingProse(500),
});

const Viewer = z.union([
  z.strictObject({
    aboutAfterTwoSeconds: text(1, 300),
    firstFrameStops: z.strictObject({
      answer: z.enum(["yes", "no", "unsure"]),
      why: text(1, 300),
    }),
    rememberedOne: text(1, 300),
  }),
  z.strictObject({ notAsked: text(1, 300) }),
]);

const AttentionReview = marketingOptionalSection({
  platformExpertRead: marketingProse(600),
  fields: marketingTable(FieldVerdict, { min: 6, max: 6 }),
  viewerAnswers: Viewer,
  besideTheCase: marketingProse(600),
});

const RightsLine = marketingOptionalSection({
  sourceLogComplete: z.boolean(),
  missing: z.array(text(1, 200)),
});

const CulturalLine = marketingOptionalSection({
  reviewer: text(1, 160),
  date: IsoDate,
  outcome: marketingProse(600),
});

function checkAttention(
  b: { decision: { decision: string }; attentionReview: unknown;
    issues: unknown },
  ctx: z.RefinementCtx,
) {
  const a = b.attentionReview as { fields?: { field: string;
    verdict: string }[] };
  if (!a.fields) return;
  const names = a.fields.map((f) => f.field);
  for (const n of MARKETING_ATTENTION_FIELDS) {
    if (names.filter((x) => x === n).length !== 1) {
      ctx.addIssue({ code: "custom", path: ["attentionReview", "fields"],
        message: `the review gives a verdict on ${n}, once` });
    }
  }
  const failed = a.fields.some((f) => f.verdict === "fail");
  if (failed && !Array.isArray(b.issues)) {
    ctx.addIssue({ code: "custom", path: ["issues"],
      message: "a failed field is named among the issues" });
  }
  if (failed && b.decision.decision === "sign-off") {
    ctx.addIssue({ code: "custom", path: ["decision", "decision"],
      message: "a piece whose case fails goes back" });
  }
}

/** The body of a review decision, one key per section. */
export const MarketingReviewDecisionBody = z.strictObject({
  decision: Decision,
  whatWorks: marketingProse(800),
  issues: Issues,
  attentionReview: AttentionReview,
  rightsLine: RightsLine,
  culturalLine: CulturalLine,
  releaseScorecard: MarketingReleaseScorecard.optional(),
  criticalFailuresChecked: MarketingCriticalFailures.optional(),
  finalWatch: MarketingFinalWatch.optional(),
}).superRefine((b, ctx) => {
  checkReleaseRecord(b, ctx);
  if (Array.isArray(b.issues)) {
    b.issues.forEach((it, i) => {
      if (it.rank !== i + 1) {
        ctx.addIssue({
          code: "custom", path: ["issues", i, "rank"],
          message: "issues are numbered 1, 2, 3 in rank order",
        });
      }
    });
  }
  checkAttention(b, ctx);
  const r = b.rightsLine;
  if ("sourceLogComplete" in r && !r.sourceLogComplete
    && r.missing.length === 0) {
    ctx.addIssue({
      code: "custom", path: ["rightsLine", "missing"],
      message: "an incomplete source log names what is missing",
    });
  }
});
export type MarketingReviewDecisionBody =
  z.infer<typeof MarketingReviewDecisionBody>;

/** The whole review decision document: frame and body. */
export const MarketingReviewDecision =
  marketingArtifact("review-decision", MarketingReviewDecisionBody);
export type MarketingReviewDecision =
  z.infer<typeof MarketingReviewDecision>;

/** Template heading -> body key. */
export const MARKETING_REVIEW_DECISION_SECTIONS = {
  "Decision": "decision",
  "What works": "whatWorks",
  "Issues": "issues",
  "Attention review": "attentionReview",
  "Rights line": "rightsLine",
  "Cultural line": "culturalLine",
  "Release scorecard": "releaseScorecard",
  "Critical failures checked": "criticalFailuresChecked",
  "Final watch": "finalWatch",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_REVIEW_DECISION_HEADER = [] as const;
