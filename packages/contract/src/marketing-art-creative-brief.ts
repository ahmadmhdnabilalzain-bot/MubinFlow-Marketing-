import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import {
  MarketingAssetId,
  MarketingAssetType,
  MarketingCriterion,
  MarketingRatio,
} from "./marketing-fields-b4a";
import { MarketingAgentId } from "./marketing-org";
import { marketingArtifact } from "./marketing-envelope";
import {
  MarketingAttentionRoutes,
  checkBuiltFrom,
  checkHookLanguage,
  requireBuiltFrom,
} from "./marketing-attention-case";

const Reference = z.strictObject({
  reference: text(1, 300),
  reason: text(1, 300),
});

const Deliverable = z.strictObject({
  assetId: MarketingAssetId,
  type: MarketingAssetType,
  placement: text(1, 200),
  ratio: MarketingRatio,
  language: z.enum(["en", "ar", "en+ar"]),
  count: z.number().int().min(1),
  platform: text(1, 60).optional(),
  duration: z.strictObject({
    minSeconds: z.number().int().min(1),
    maxSeconds: z.number().int().min(1),
  }).refine((d) => d.maxSeconds >= d.minSeconds, {
    message: "the longest length is not under the shortest",
  }).optional(),
  owner: MarketingAgentId,
  due: IsoDate,
});

const Ref = marketingSection({
  name: text(1, 200),
  assets: text(1, 300),
  makers: z.array(MarketingAgentId).min(1),
  businessOwner: text(1, 120).optional(),
  approver: text(1, 120).optional(),
  roundDates: marketingTable(z.strictObject({
    round: z.number().int().min(1),
    due: IsoDate,
  }), { min: 1 }),
});

const Objective = marketingSection({
  metric: text(1, 200),
  target: text(1, 300),
  briefGoal: marketingProse(600),
  viewerAction: text(1, 200).optional(),
});

const Audience = marketingSection({
  description: marketingProse(800),
  customerQuote: text(1, 300),
  awareness: marketingSection({
    stage: z.enum(["unaware", "problem", "solution", "product",
      "most-aware"]),
    evidence: marketingProse(500),
  }).optional(),
});

const Tension = marketingSection({
  tension: text(1, 300),
  insight: marketingProse(600),
});

const Proposition = marketingSection({
  proposition: text(1, 300),
  proof: marketingProse(500),
}).refine((p) => p.proposition.split(/\s+/).length <= 20, {
  message: "the proposition is at most 20 words", path: ["proposition"],
});

const Tone = marketingSection({
  traits: marketingTable(z.strictObject({
    is: text(1, 60),
    isNot: text(1, 60),
  }), { min: 3, max: 3 }),
  sampleLine: text(1, 300),
  language: z.enum(["arabic", "english", "both"]),
  languageMix: marketingProse(600).optional(),
}).refine((t) => (t.language === "both") === (t.languageMix !== undefined), {
  message: "the language mix is given when the language is both, only then",
  path: ["languageMix"],
});

const Calendar = marketingSection({
  launchDate: IsoDate,
  overlaps: text(1, 300),
  approvalDate: IsoDate,
  shootDate: marketingOrNotApplicable(IsoDate),
});

const References = marketingSection({
  onBrief: marketingTable(Reference, { min: 3, max: 3 }),
  antiReferences: marketingTable(Reference, { min: 2, max: 2 }),
});

const Success = marketingSection({
  primaryMetric: text(1, 300),
  guardrail: text(1, 300),
  reviewCriteria: z.array(MarketingCriterion).min(1),
});

const SignOffPath = marketingSection({
  order: z.array(text(1, 300)).min(1),
  clientApproval: marketingSection({
    who: text(1, 120),
    by: IsoDate,
  }),
});

const Budget = marketingSection({
  production: marketingProse(600),
  cap: Money,
});

const MessageProof = z.strictObject({
  message: text(1, 300),
  proof: text(1, 300),
});

const RequiredAsset = z.strictObject({
  kind: z.enum(["person", "product", "location", "footage"]),
  item: text(1, 200),
  holder: text(1, 200),
});

const ClaimSource = z.strictObject({
  claim: text(1, 300),
  source: text(1, 300),
  limit: text(1, 300),
});

const Lines = z.array(text(1, 300)).min(1);

/** The body of the creative brief, one key per section. */
export const MarketingCreativeBriefBody = z.strictObject({
  reference: Ref,
  objective: Objective,
  audience: Audience,
  tensionAndInsight: Tension,
  proposition: Proposition,
  attentionCase: MarketingAttentionRoutes,
  messagesAndProof: marketingTable(MessageProof, { min: 1 }).optional(),
  toneAndVoice: Tone,
  deliverables: marketingTable(Deliverable, { min: 1 }),
  requiredAssets: marketingTable(RequiredAsset, { min: 1 }).optional(),
  claimSources: marketingTable(ClaimSource, { min: 1 }).optional(),
  mandatories: Lines,
  noGos: Lines,
  calendar: Calendar,
  references: References,
  success: Success,
  signOffPath: SignOffPath,
  budgetAndProductionNotes: Budget,
});
export type MarketingCreativeBriefBody =
  z.infer<typeof MarketingCreativeBriefBody>;

/** The whole creative brief document: frame and body. */
export const MarketingCreativeBrief = marketingArtifact(
  "creative-brief", MarketingCreativeBriefBody,
).superRefine((doc, ctx) => {
  requireBuiltFrom(doc, ctx, ["brand-guidelines"], "a creative brief");
  const a = doc.body.attentionCase;
  checkBuiltFrom(doc, a.case.origin.findingRef, ctx,
    ["body", "attentionCase", "case", "origin", "findingRef"]);
  const lang = { arabic: "ar", english: "en", both: "both" }[
    doc.body.toneAndVoice.language];
  checkHookLanguage(a.case.hook, lang, ctx,
    ["body", "attentionCase", "case", "hook"]);
  a.routes.forEach((r, i) => checkHookLanguage(r.hook, lang, ctx,
    ["body", "attentionCase", "routes", i, "hook"]));
});
export type MarketingCreativeBrief = z.infer<typeof MarketingCreativeBrief>;

/** Template heading -> body key. */
export const MARKETING_CREATIVE_BRIEF_SECTIONS = {
  "Reference": "reference",
  "Objective": "objective",
  "Audience": "audience",
  "Tension and insight": "tensionAndInsight",
  "Proposition": "proposition",
  "Attention case": "attentionCase",
  "Supporting messages and proof points": "messagesAndProof",
  "Tone and voice": "toneAndVoice",
  "Deliverables": "deliverables",
  "Required people, products, locations and footage": "requiredAssets",
  "Claim sources and legal limits": "claimSources",
  "Mandatories": "mandatories",
  "No-gos": "noGos",
  "Calendar": "calendar",
  "References": "references",
  "Success": "success",
  "Sign-off path": "signOffPath",
  "Budget and production notes": "budgetAndProductionNotes",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_CREATIVE_BRIEF_HEADER = [] as const;
