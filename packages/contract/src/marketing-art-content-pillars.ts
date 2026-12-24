import { z } from "zod";
import { IsoDate, Lang, text } from "./primitives";
import {
  MarketingLooseMeasure,
  MarketingPercent,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingTextList } from "./marketing-fields-b2";
import { marketingArtifact } from "./marketing-envelope";
import { marketingRequireProvisional } from "./marketing-assumed-figures";
import { boundedText } from "./marketing-bounds";

/** The four stages a content mix is split by. */
export const MarketingContentStage = z.enum([
  "reach", "consideration", "conversion", "retention",
]);
export type MarketingContentStage = z.infer<typeof MarketingContentStage>;

const Score = z.number().int().min(1).max(5);

const StageShare = z.strictObject({
  stage: MarketingContentStage,
  share: MarketingPercent,
  reason: text(1, 200),
});

const Platform = z.strictObject({
  platform: text(1, 120),
  job: boundedText(1, 120, "id"),
  languages: z.array(Lang).min(1),
});

const PurposeMix = marketingSection({
  objective: marketingProse(800),
  stages: marketingTable(StageShare, { min: 1 }),
  platforms: marketingTable(Platform, { min: 1 }),
}).superRefine((s, ctx) => {
  const sum = s.stages.reduce((a, r) => a + r.share, 0);
  if (Math.abs(sum - 100) > 0.001) {
    ctx.addIssue({ code: "custom", path: ["stages"],
      message: `the shares sum to ${sum}, not 100` });
  }
});

const PillarRow = z.strictObject({
  pillar: text(1, 120),
  segment: text(1, 160),
  entryPoints: text(1, 200),
  stage: MarketingContentStage,
  kpi: text(1, 120),
  target: MarketingLooseMeasure,
});

/** One pillar with why: also the pillar of one small order's strategy. */
export const MarketingPillarDetail = z.strictObject({
  pillar: text(1, 120),
  purpose: marketingProse(500),
  proofSources: marketingTextList(400),
  formats: marketingTextList(200),
  topics: z.array(text(1, 200)).min(1),
  constraints: marketingTextList(300),
});

const Pillars = marketingSection({
  list: marketingTable(PillarRow, { min: 1 }),
  details: marketingTable(MarketingPillarDetail, { min: 1 }),
}).superRefine((p, ctx) => {
  if (p.details.length !== p.list.length) {
    ctx.addIssue({ code: "custom", path: ["details"],
      message: "every pillar has its details, and no more" });
  }
});

const Idea = z.strictObject({
  idea: text(1, 120),
  organisingIdea: text(1, 200),
  entryPoint: text(1, 200),
  start: IsoDate,
  end: IsoDate,
  channels: marketingTextList(120),
  kpi: text(1, 120),
  baseline: MarketingLooseMeasure,
}).superRefine((i, ctx) => {
  if (i.end < i.start) {
    ctx.addIssue({ code: "custom", path: ["end"],
      message: "the idea ends after it starts" });
  }
});

const IdeaScore = z.strictObject({
  idea: text(1, 120),
  reach: Score,
  fit: Score,
  proof: Score,
  effort: Score,
  signOffRisk: Score,
});

const Test = z.strictObject({
  hypothesis: text(1, 300),
  metric: text(1, 160),
  stopRule: text(1, 200),
});

export const MarketingNotMaking = z.strictObject({
  item: text(1, 200),
  reason: text(1, 300),
});

const VoiceNotes = marketingSection({
  tone: marketingProse(600),
  wordsToUse: marketingTextList(200),
  wordsToAvoid: marketingTextList(200),
  arabicApproach: marketingProse(600),
  mandatoryElements: marketingTextList(300),
});

/** The body of the content pillars, one key per template section. */
export const MarketingContentPillarsBody = z.strictObject({
  purposeMix: PurposeMix,
  pillars: Pillars,
  campaignIdeas: marketingSection({
    ideas: marketingTable(Idea, { min: 1 }),
    scores: marketingTable(IdeaScore, { min: 1 }),
  }),
  testSlate: marketingTable(Test, { min: 1 }),
  voiceNotes: VoiceNotes,
  notMaking: marketingTable(MarketingNotMaking, { min: 1 }),
});
export type MarketingContentPillarsBody =
  z.infer<typeof MarketingContentPillarsBody>;

/** The whole content pillars document: frame and body. */
export const MarketingContentPillars =
  marketingArtifact("content-pillars", MarketingContentPillarsBody)
    .superRefine(marketingRequireProvisional);
export type MarketingContentPillars = z.infer<typeof MarketingContentPillars>;

/** The part of the pillars document one small social order needs (5cm):
 * what must change, the pillars with why each, and what is not made. Who
 * buys, the claim and its proof are the filed positioning. `plain` is the
 * same said to the client, in the order's languages. */
export const MarketingOrderStrategy = z.strictObject({
  objective: marketingProse(800),
  pillars: z.array(MarketingPillarDetail).min(1),
  notMaking: z.array(MarketingNotMaking).min(1),
  // filed when a rivals study was read: what they all show, and our no
  rivals: z.strictObject({ allShow: marketingTextList(300),
    weDoNot: marketingProse(600) }).optional(),
  plain: z.strictObject({ en: z.string().trim().optional(),
    ar: z.string().trim().optional() }),
});

/** Template heading -> body key. */
export const MARKETING_CONTENT_PILLARS_SECTIONS = {
  "Purpose and mix": "purposeMix",
  "Pillars": "pillars",
  "Campaign ideas": "campaignIdeas",
  "Test slate": "testSlate",
  "Voice notes": "voiceNotes",
  "Not making": "notMaking",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_CONTENT_PILLARS_HEADER = [] as const;
