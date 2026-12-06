import { z } from "zod";
import { IsoDate, Lang, text } from "./primitives";
import {
  MarketingLooseMeasure,
  MarketingLanguageChoice,
} from "./marketing-fields-b4b";
import {
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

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
  seconds: MarketingLooseMeasure,
});

const Claim = z.strictObject({
  claim: text(1, 300),
  approver: text(1, 120),
});

const Summary = marketingSection({
  briefId: text(1, 60),
  calendarId: text(1, 60),
  platformAndPlacement: marketingProse(600),
  objective: marketingProse(1200),
  audience: marketingProse(400),
  singleMessage: marketingProse(300),
  whyNow: marketingProse(300),
});

const Delivery = marketingSection({
  masterRatio: z.enum(["9x16", "1x1", "4x5", "16x9"]),
  length: MarketingLooseMeasure,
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
    publication: IsoDate,
  }),
});

const Captions = marketingSection({
  captionText: marketingProse(800),
  altText: marketingProse(400),
  burnedInSubtitles: marketingProse(400),
});

const Rights = marketingSection({
  claims: marketingTable(Claim),
  talent: marketingProse(600),
  disclosure: marketingProse(400),
  sensitiveContentChecked: marketingProse(400),
});

/** The body of a short-form video brief, one key per template section. */
export const MarketingVideoBriefBody = z.strictObject({
  briefSummary: Summary,
  deliverySpecification: Delivery,
  script: marketingTable(Beat, { min: 1 }),
  shotList: marketingTable(Shot, { min: 1 }),
  captions: Captions,
  sound: marketingProse(600),
  claimsAndRights: Rights,
});
export type MarketingVideoBriefBody = z.infer<typeof MarketingVideoBriefBody>;

/** The whole video brief: frame and body. */
export const MarketingVideoBrief =
  marketingArtifact("video-brief", MarketingVideoBriefBody);
export type MarketingVideoBrief = z.infer<typeof MarketingVideoBrief>;

/** Template heading -> body key. */
export const MARKETING_VIDEO_BRIEF_SECTIONS = {
  "Brief summary": "briefSummary",
  "Delivery specification": "deliverySpecification",
  "Script": "script",
  "Shot list": "shotList",
  "Captions": "captions",
  "Sound": "sound",
  "Claims and rights": "claimsAndRights",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_VIDEO_BRIEF_HEADER = [] as const;
