import { z } from "zod";
import { IsoDate, Lang, text } from "./primitives";
import {
  MarketingGulfTime,
  MarketingMeasure,
  marketingKnown,
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import {
  MarketingCasePointer,
  checkBuiltFrom,
  requireBuiltFrom,
} from "./marketing-attention-case";
import { boundedText } from "./marketing-bounds";

const Span = z.strictObject({ start: z.number().min(0), end: z.number() });

const Beat = z.strictObject({
  beat: text(1, 40),
  time: Span,
  picture: text(1, 300),
  voice: text(1, 300),
  onScreenText: text(1, 300),
});

const Shot = z.strictObject({
  shot: text(1, 40),
  framing: text(1, 80),
  action: text(1, 200),
  location: text(1, 120),
  talent: text(1, 120),
  seconds: MarketingMeasure,
});

const Claim = z.strictObject({
  claim: text(1, 300),
  approver: text(1, 120),
  limits: text(1, 300),
});

const CutDown = z.strictObject({
  cutDown: text(1, 120),
  seconds: MarketingMeasure,
});

const Summary = marketingSection({
  briefId: boundedText(1, 60, "id"),
  calendarId: boundedText(1, 60, "id"),
  platformAndPlacement: marketingProse(600),
  objective: marketingProse(1200),
  audience: marketingProse(400),
  singleMessage: marketingProse(300),
  whyNow: marketingProse(300),
});

const Delivery = marketingSection({
  masterRatio: z.enum(["9x16", "1x1", "4x5", "16x9"]),
  length: marketingSection({
    master: MarketingMeasure,
    cutDowns: marketingTable(CutDown),
  }),
  language: marketingTable(z.strictObject({ voice: Lang, subtitles: Lang }),
    { min: 1 }),
  resolutionAndFrameRate: z.strictObject({
    width: z.number().int().min(1),
    height: z.number().int().min(1),
    fps: z.number().min(1),
  }),
  deliverables: z.array(text(1, 120)).min(1),
  dates: z.strictObject({
    shoot: IsoDate,
    firstCut: IsoDate,
    review: IsoDate,
    publication: MarketingGulfTime,
  }),
});

const Captions = marketingSection({
  captionText: marketingKnown(marketingProse(800)),
  altText: marketingProse(400),
  burnedInSubtitles: marketingProse(400),
});

const Rights = marketingSection({
  claims: marketingTable(Claim),
  sectorRule: marketingOrNotApplicable(marketingProse(800)),
  talent: marketingProse(600),
  disclosure: marketingProse(400),
  sensitiveContentChecked: marketingProse(400),
});

/** The body of a short-form video brief, one key per template section. */
export const MarketingVideoBriefBody = z.strictObject({
  briefSummary: Summary,
  attentionCase: MarketingCasePointer,
  deliverySpecification: Delivery,
  script: marketingSection({
    hook: marketingProse(500),
    callToAction: marketingProse(500),
    beats: marketingTable(Beat, { min: 1 }),
  }),
  shotList: marketingSection({
    shots: marketingTable(Shot, { min: 1 }),
    captionSafeArea: marketingProse(500),
  }),
  captions: Captions,
  sound: marketingProse(600),
  claimsAndRights: Rights,
});
export type MarketingVideoBriefBody = z.infer<typeof MarketingVideoBriefBody>;

/** The whole video brief: frame and body. */
export const MarketingVideoBrief = marketingArtifact(
  "video-brief", MarketingVideoBriefBody,
).superRefine((doc, ctx) => {
  requireBuiltFrom(doc, ctx, ["brand-guidelines"], "a video brief");
  checkBuiltFrom(doc, doc.body.attentionCase.caseOf, ctx,
    ["body", "attentionCase", "caseOf"]);
});
export type MarketingVideoBrief = z.infer<typeof MarketingVideoBrief>;

/** Template heading -> body key. */
export const MARKETING_VIDEO_BRIEF_SECTIONS = {
  "Brief summary": "briefSummary",
  "Attention case": "attentionCase",
  "Delivery specification": "deliverySpecification",
  "Script": "script",
  "Shot list": "shotList",
  "Captions": "captions",
  "Sound": "sound",
  "Claims and rights": "claimsAndRights",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_VIDEO_BRIEF_HEADER = [] as const;

/** The brief of a social order's video: the written sections of the video
 * brief. Such an order has no attention case and no shoot, and its
 * delivery facts are the order's own, so none of those is written. */
export const MarketingSocialVideoBriefBody = MarketingVideoBriefBody.pick({
  script: true, shotList: true, captions: true, sound: true,
  claimsAndRights: true,
}).extend({
  summary: MarketingVideoBriefBody.shape.briefSummary.pick({
    objective: true, audience: true, singleMessage: true, whyNow: true,
  }),
});
export type MarketingSocialVideoBriefBody =
  z.infer<typeof MarketingSocialVideoBriefBody>;
