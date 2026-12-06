import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  MarketingLanguageChoice,
  MarketingUtm,
} from "./marketing-fields-b4b";
import {
  marketingKnown,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const NotApplicable = z.strictObject({ notApplicable: text(1, 300) });
const maybe = <T extends z.ZodType>(s: T) => z.union([s, NotApplicable]);

const Brief = marketingSection({
  job: text(1, 200),
  reader: marketingProse(500),
  awarenessStage: marketingSection({
    stage: z.enum(["unaware", "problem", "solution", "product",
      "most-aware"]),
    evidence: marketingProse(500),
  }),
  singleAction: text(1, 200),
  languageAndAddress: marketingSection({
    language: MarketingLanguageChoice,
    arabicAddress: maybe(marketingProse(800)),
  }),
  tracking: marketingSection({
    utm: maybe(MarketingUtm),
    names: z.array(text(1, 120)).min(1),
  }),
});

const Voice = marketingSection({
  phrasesUsed: marketingTable(z.strictObject({
    phrase: text(1, 300),
    source: text(1, 300),
    date: marketingKnown(IsoDate),
  })),
  gaps: marketingProse(800),
});

const Words = z.strictObject({
  words: text(1, 400),
  gloss: text(1, 400).optional(),
  count: z.number().int().min(0),
  limit: z.number().int().min(1),
});

const Block = z.strictObject({
  heading: text(1, 120),
  assetId: text(1, 80),
  placement: text(1, 400),
  language: MarketingLanguageChoice,
  headline: marketingTable(Words, { min: 1 }),
  body: marketingTable(Words, { min: 1 }),
  callToAction: z.strictObject({
    label: text(1, 120),
    destination: text(1, 300),
  }),
  formText: maybe(marketingProse(800)),
  titleAndDescription: maybe(marketingProse(800)),
  variant: z.strictObject({ id: text(1, 60), variable: text(1, 200) }),
});

const Claim = z.strictObject({
  claim: text(1, 200),
  type: z.enum(["fact", "offer", "health"]),
  proofHeld: marketingKnown(text(1, 300)),
  status: text(1, 200),
  approver: marketingKnown(text(1, 120)),
});

const Policy = marketingSection({
  platformRules: marketingProse(1200),
  sectorRules: maybe(marketingProse(800)),
  clientMustHold: maybe(marketingProse(800)),
});

const TestPlan = z.union([
  marketingSection({
    hypothesis: marketingProse(600),
    metricAndSource: marketingProse(600),
  }),
  z.strictObject({ noTest: text(1, 300) }),
]);

/** The body of a copy deliverable, one key per template section. */
export const MarketingCopyDeliverableBody = z.strictObject({
  brief: Brief,
  voiceOfCustomer: Voice,
  assets: marketingTable(Block, { min: 1 }),
  claimsLog: marketingTable(Claim),
  policyAndCompliance: Policy,
  testPlan: TestPlan,
  selfCheck: marketingSection({
    preHandoffChecklistResult: marketingProse(800),
  }),
}).superRefine((b, ctx) => {
  b.assets.forEach((a, i) => {
    for (const part of ["headline", "body"] as const) {
      a[part].forEach((w, j) => {
        if (w.count > w.limit) {
          ctx.addIssue({ code: "custom", path: ["assets", i, part, j, "count"],
            message: "the count is over the limit" });
        }
      });
    }
  });
});
export type MarketingCopyDeliverableBody =
  z.infer<typeof MarketingCopyDeliverableBody>;

/** The whole copy deliverable: frame and body. */
export const MarketingCopyDeliverable =
  marketingArtifact("copy-deliverable", MarketingCopyDeliverableBody);
export type MarketingCopyDeliverable =
  z.infer<typeof MarketingCopyDeliverable>;

/** Template heading -> body key. */
export const MARKETING_COPY_DELIVERABLE_SECTIONS = {
  "Brief": "brief",
  "Voice of customer": "voiceOfCustomer",
  "Assets": "assets",
  "Claims log": "claimsLog",
  "Policy and compliance": "policyAndCompliance",
  "Test plan": "testPlan",
  "Self-check": "selfCheck",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_COPY_DELIVERABLE_HEADER = [] as const;
