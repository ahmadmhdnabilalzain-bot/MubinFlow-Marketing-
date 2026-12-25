import { MarketingArabicRegister } from "./marketing-arabic-variety";
import { z } from "zod";
import { IsoDate, text } from "./primitives";
import { MarketingUtm } from "./marketing-fields-b4b";
import { MarketingLanguageChoice, marketingLanguageChoiceOf,
  marketingLanguageCodes } from "./marketing-order-languages";
import {
  marketingKnown,
  marketingOptionalSection,
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import {
  MarketingCopyCaseRow,
  checkBuiltFrom,
  checkCues,
  checkHookLanguage,
  requireBuiltFrom,
} from "./marketing-attention-case";
import { boundedText } from "./marketing-bounds";

const CopyUtm = z.strictObject({
  source: text(1, 60),
  medium: text(1, 60),
  campaign: text(1, 120),
  content: text(1, 60),
});

const Name = z.strictObject({
  kind: z.enum(["campaign", "ad-group", "flow", "file"]),
  name: text(1, 120),
});

const Brief = marketingSection({
  job: boundedText(1, 200, "id"),
  reader: marketingProse(500),
  awarenessStage: marketingSection({
    stage: z.enum(["unaware", "problem", "solution", "product",
      "most-aware"]),
    evidence: marketingProse(500),
  }),
  singleAction: text(1, 200),
  languageAndAddress: marketingSection({
    language: MarketingLanguageChoice,
    arabicAddress: marketingOrNotApplicable(marketingProse(800)),
  }),
  utm: marketingOrNotApplicable(CopyUtm),
  names: marketingTable(Name, { min: 1 }),
});

const Voice = marketingSection({
  phrasesUsed: marketingTable(z.strictObject({
    phrase: text(1, 300),
    source: text(1, 300),
    date: marketingKnown(IsoDate),
  }), { min: 1 }),
  gaps: marketingProse(800),
});

const Words = z.strictObject({
  words: text(1, 400),
  gloss: text(1, 400).optional(),
  count: z.number().int().min(0),
  limit: z.number().int().min(1),
});

const ArabicRoute = marketingSection({
  register: MarketingArabicRegister,
  digits: z.enum(["western", "eastern"]),
  route: z.enum(["translated", "localised", "transcreated", "original"]),
});

const Block = z.strictObject({
  heading: text(1, 120),
  assetId: boundedText(1, 80, "id"),
  placement: marketingProse(800),
  language: MarketingLanguageChoice,
  headline: marketingTable(Words, { min: 1 }),
  body: marketingTable(Words, { min: 1 }),
  arabicRegisterDigitsAndRoute: marketingOrNotApplicable(ArabicRoute),
  callToAction: z.strictObject({
    label: text(1, 160),
    destination: text(1, 300),
  }),
  formText: marketingOrNotApplicable(marketingProse(800)),
  titleAndDescription: marketingOrNotApplicable(marketingProse(800)),
  variant: z.strictObject({ id: boundedText(1, 60, "id"), variable: text(1,
    200) }),
});

const Claim = z.strictObject({
  id: boundedText(1, 40, "id").optional(),
  claim: text(1, 200),
  type: z.enum(["fact", "number", "comparison", "superlative", "offer",
    "outcome", "testimonial", "price", "health", "finance", "tax"]),
  proofHeld: marketingKnown(text(1, 300)),
  status: z.enum(["supported", "needs-document", "softened", "removed"]),
  approver: text(1, 120),
  evidence: text(1, 300).optional(),
  dateChecked: IsoDate.optional(),
  confidence: z.enum(["confirmed", "qualified", "uncertain",
    "unsupported"]).optional(),
  usageDecision: z.enum(["use", "qualify", "remove",
    "ask-for-approval"]).optional(),
  qualifier: text(1, 200).optional(),
});

const Policy = marketingSection({
  platformRules: marketingProse(1200),
  sectorRules: marketingOrNotApplicable(marketingProse(800)),
  clientMustHold: marketingOrNotApplicable(marketingProse(800)),
});

const TestPlan = marketingOptionalSection({
  hypothesis: marketingProse(600),
  metricAndSource: marketingProse(800),
});

type CopyBody = {
  assets: { assetId: string; language: string }[];
  attentionCase: z.infer<typeof MarketingCopyCaseRow>[];
  claimsLog: { id?: string | undefined }[];
};

function checkCaseRows(b: CopyBody, ctx: z.RefinementCtx) {
  const ids = b.assets.map((a) => a.assetId);
  const logged = b.claimsLog.flatMap((c) => c.id ? [c.id] : []);
  b.attentionCase.forEach((r, i) => {
    const at = ["attentionCase", i];
    const named = r.assets.map((x) => b.assets.find((a) => a.assetId === x));
    r.assets.forEach((x, j) => {
      if (!ids.includes(x)) {
        ctx.addIssue({ code: "custom", path: [...at, "assets", j],
          message: `${x} is not an asset of this deliverable` });
      }
    });
    const langs = named.flatMap((a) =>
      a ? marketingLanguageCodes(a.language) : []);
    const lang = langs.length ? marketingLanguageChoiceOf(langs) : "";
    if (lang) checkHookLanguage(r.hookAsWritten, lang, ctx,
      [...at, "hookAsWritten"]);
    const proofs = (r.claimIds ?? []).filter((x) => logged.includes(x));
    (r.claimIds ?? []).forEach((x, j) => {
      if (!logged.includes(x)) {
        ctx.addIssue({ code: "custom", path: [...at, "claimIds", j],
          message: `${x} is not a row of the claims log` });
      }
    });
    checkCues(r.hookAsWritten, ctx, [...at, "hookAsWritten"],
      proofs.length > 0 ? ["*"] : []);
  });
}

/** The body of a copy deliverable, one key per template section. */
export const MarketingCopyDeliverableBody = z.strictObject({
  brief: Brief,
  voiceOfCustomer: Voice,
  assets: marketingTable(Block, { min: 1 }),
  attentionCase: marketingTable(MarketingCopyCaseRow, { min: 1 }),
  claimsLog: marketingTable(Claim),
  policyAndCompliance: Policy,
  testPlan: TestPlan,
  selfCheck: marketingSection({
    preHandoffChecklistResult: marketingProse(800),
  }),
}).superRefine((b, ctx) => {
  const cased = b.attentionCase.flatMap((r) => r.assets);
  checkCaseRows(b, ctx);
  b.assets.forEach((a, i) => {
    if (!cased.includes(a.assetId)) {
      ctx.addIssue({ code: "custom", path: ["attentionCase"],
        message: `asset ${a.assetId} has no case for attention` });
    }
    for (const part of ["headline", "body"] as const) {
      a[part].forEach((w, j) => {
        if (w.count > w.limit) {
          ctx.addIssue({ code: "custom", path: ["assets", i, part, j, "count"],
            message: "the count is over the limit" });
        }
      });
    }
    // reviewers read English: any other language needs a gloss (4rk)
    if (marketingLanguageCodes(a.language).some((l) => l !== "en")) {
      a.body.forEach((w, j) => {
        if (w.gloss === undefined) {
          ctx.addIssue({ code: "custom",
            path: ["assets", i, "body", j, "gloss"],
            message: "body words not in English carry an English gloss" });
        }
      });
    }
  });
});
export type MarketingCopyDeliverableBody =
  z.infer<typeof MarketingCopyDeliverableBody>;

/** The whole copy deliverable: frame and body. */
export const MarketingCopyDeliverable = marketingArtifact(
  "copy-deliverable", MarketingCopyDeliverableBody,
).superRefine((doc, ctx) => {
  requireBuiltFrom(doc, ctx, ["brand-guidelines"], "a copy deliverable");
  doc.body.attentionCase.forEach((r, i) => checkBuiltFrom(doc, r.caseOf,
    ctx, ["body", "attentionCase", i, "caseOf"]));
});
export type MarketingCopyDeliverable =
  z.infer<typeof MarketingCopyDeliverable>;

/** Template heading -> body key. */
export const MARKETING_COPY_DELIVERABLE_SECTIONS = {
  "Brief": "brief",
  "Voice of customer": "voiceOfCustomer",
  "Assets": "assets",
  "Attention case": "attentionCase",
  "Claims log": "claimsLog",
  "Policy and compliance": "policyAndCompliance",
  "Test plan": "testPlan",
  "Self-check": "selfCheck",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_COPY_DELIVERABLE_HEADER = [] as const;
