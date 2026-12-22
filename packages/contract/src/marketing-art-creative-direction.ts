import { z } from "zod";
import { IsoDate, Lang, Money, text } from "./primitives";
import {
  MarketingMeasure,
  marketingKnown,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { MarketingAssetType, MarketingRatio } from "./marketing-fields-b4a";
import { marketingArtifact } from "./marketing-envelope";
import { requireBuiltFrom } from "./marketing-attention-case";
import { boundedText } from "./marketing-bounds";

const Score = z.number().int().min(0).max(3);

const Territory = z.strictObject({
  name: text(1, 120),
  truth: text(1, 300),
  tone: text(1, 200),
  scores: z.strictObject({
    fit: Score, distinct: Score, legs: Score, craft: Score,
  }),
  outcome: z.enum(["kept", "dropped"]),
  why: marketingProse(500),
});

const Beat = z.strictObject({
  startSecond: z.number().int().min(0),
  endSecond: z.number().int().min(1),
  beat: marketingProse(600),
});

const Execution = z.strictObject({
  assetId: boundedText(1, 40, "id"),
  channel: text(1, 120),
  type: MarketingAssetType,
  ratio: MarketingRatio,
  language: z.array(Lang).min(1),
  hook: text(1, 300),
  callToAction: text(1, 200),
});

const Summary = marketingSection({
  territory: text(1, 200),
  idea: marketingProse(800),
  audienceAction: text(1, 300),
  goal: z.strictObject({
    number: MarketingMeasure,
    period: text(1, 200),
    ceilingCost: Money,
  }),
  today: MarketingMeasure,
});

const Problem = marketingSection({
  objective: marketingProse(600),
  audience: marketingProse(600),
  obstacle: marketingProse(800),
  insight: marketingProse(800),
});

/** The headline here is the direction's own line. It is advisory: the
 * website concepts (LEDGER 4ku) each write their own headline, and none
 * must use this one. A document that calls it fixed is refused. */
const Idea = marketingSection({
  headline: text(1, 200),
  headlineBinding: z.literal("advisory").optional(),
  repeatingDevice: marketingProse(800),
  swapTest: marketingProse(600),
  fixedElements: text(1, 200),
});

const Languages = marketingSection({
  howWritten: marketingProse(800),
  whereArabicLeads: marketingProse(600),
  lockups: text(1, 300),
});

const LookAndSound = marketingSection({
  imagery: marketingProse(600),
  imageryRules: marketingTable(z.strictObject({
    rule: marketingProse(600),
    reason: marketingProse(800),
  }), { min: 1 }),
  colourUse: marketingTable(z.strictObject({
    name: text(1, 60),
    hex: z.string().regex(/^[0-9A-F]{6}$/),
    use: text(1, 100),
  }), { min: 1 }),
  typography: text(1, 300),
  motion: text(1, 300),
  musicOrSonicDevice: text(1, 300),
});

/** A fixed row that pins words or a screen for every landing concept. */
const FIXES_WORDS = /\b(headline|verbatim|as written|unaltered)\b/i;

const FixedAndFlexible = marketingSection({
  fixed: z.array(text(1, 300)).min(1),
  flexible: z.array(text(1, 300)).min(1),
});

const Rights = marketingSection({
  assetRights: marketingTable(z.strictObject({
    assetType: text(1, 120),
    licenceStatus: marketingProse(500),
  }), { min: 1 }),
  expertReview: z.strictObject({
    reviewer: text(1, 200),
    approvalRoute: marketingProse(600),
    authority: text(1, 300),
  }),
  culturalChecks: marketingTable(z.strictObject({
    check: text(1, 300),
    reviewer: text(1, 160),
    date: IsoDate,
    outcome: marketingProse(500),
  }), { min: 1 }),
});

const Production = marketingSection({
  plan: marketingProse(600),
  outputs: text(1, 300),
  estimate: marketingKnown(Money),
  options: marketingTable(z.strictObject({
    name: text(1, 80),
    scope: text(1, 300),
  }), { min: 2, max: 2 }),
});

const Testing = marketingSection({
  hypothesis: marketingProse(500),
  variable: text(1, 300),
  primaryMetric: text(1, 300),
  guardrail: text(1, 300),
  stopDate: marketingKnown(IsoDate),
});

/** The body of the creative direction, one key per section. */
export const MarketingCreativeDirectionBody = z.strictObject({
  summary: Summary,
  theProblem: Problem,
  territoriesExplored: marketingTable(Territory, { min: 3, max: 3 }),
  theIdea: Idea,
  theStory: marketingTable(Beat, { min: 1 }),
  executionsByChannel: marketingTable(Execution, { min: 1 }),
  arabicAndEnglish: Languages,
  lookAndSound: LookAndSound,
  fixedAndFlexible: FixedAndFlexible,
  rightsAndCulturalRecord: Rights,
  productionAndBudget: Production,
  testingPlan: Testing,
});
export type MarketingCreativeDirectionBody =
  z.infer<typeof MarketingCreativeDirectionBody>;

/** The whole creative direction document: frame and body. */
export const MarketingCreativeDirection = marketingArtifact(
  "creative-direction", MarketingCreativeDirectionBody,
).superRefine((doc, ctx) => {
  requireBuiltFrom(doc, ctx, ["brand-guidelines"], "a creative direction");
  doc.body.fixedAndFlexible.fixed.forEach((row, i) => {
    if (FIXES_WORDS.test(row)) {
      ctx.addIssue({ code: "custom",
        path: ["body", "fixedAndFlexible", "fixed", i],
        message: "the direction fixes no headline, belief or screen word "
          + "for the landing concepts; they write their own (LEDGER 4ll)" });
    }
  });
});
export type MarketingCreativeDirection =
  z.infer<typeof MarketingCreativeDirection>;

/** Template heading -> body key. */
export const MARKETING_CREATIVE_DIRECTION_SECTIONS = {
  "Summary": "summary",
  "The problem": "theProblem",
  "Territories explored": "territoriesExplored",
  "The idea": "theIdea",
  "The story": "theStory",
  "Executions by channel": "executionsByChannel",
  "Arabic and English": "arabicAndEnglish",
  "Look and sound": "lookAndSound",
  "Fixed and flexible": "fixedAndFlexible",
  "Rights and cultural record": "rightsAndCulturalRecord",
  "Production and budget": "productionAndBudget",
  "Testing plan": "testingPlan",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_CREATIVE_DIRECTION_HEADER = [] as const;
