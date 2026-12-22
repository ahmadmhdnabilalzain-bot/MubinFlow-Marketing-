import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  MarketingOwner,
  marketingKnown,
  marketingOrNotApplicable,
  marketingProse,
} from "./marketing-fields";
import {
  MarketingHash, MarketingStepId, MarketingUsdMicros,
} from "./marketing-product-ids";
import { boundedText } from "./marketing-bounds";

/** The creative file pattern: lower case, language and version last. */
export const MARKETING_FILE_NAME = new RegExp(
  "^[a-z0-9_]{6,80}_(ar|en)_v[0-9]{1,3}\\.[a-z0-9]{2,5}$");

/** One file of the delivery sheet, with what was measured on it. */
export const MarketingDeliveredFile = z.strictObject({
  destinationId: boundedText(1, 20, "id"),
  fileName: z.string().regex(MARKETING_FILE_NAME),
  placement: text(1, 160),
  rightSize: text(1, 200),
  resolution: text(1, 40),
  durationSeconds: z.number().positive(),
  frameRate: z.number().positive(),
  loudness: marketingOrNotApplicable(z.strictObject({
    lufs: z.number().min(-70).max(0),
    truePeakDbtp: z.number().min(-40).max(3),
  })),
  fileSizeKb: z.number().int().min(1),
  /** The hash of the file the host rendered for the piece. */
  fileHash: MarketingHash.optional(),
});

/** The closed list of results of a check item (video-editing inputs). */
export const MarketingCheckResult = z.enum([
  "pass", "fail", "not-checked", "viewer-confirmed", "held-for-a-person",
  "person-to-confirm", "not-applicable",
]);
export type MarketingCheckResult = z.infer<typeof MarketingCheckResult>;

/** One item of the final check, with its evidence. */
export const MarketingCheckItem = z.strictObject({
  // bound: id: an item of the pack's numbered final check
  item: z.number().int().min(1).max(40),
  inputUsed: text(1, 120),
  result: MarketingCheckResult,
  evidence: marketingProse(500),
  action: marketingProse(300).optional(),
});

/** The eleven lines of the scoring sheet of the video-editing pack. */
export const MARKETING_SCORE_LINES = ["hook", "story", "pacing", "clarity",
  "picture", "colour", "sound", "titles", "brand-fit", "platform-fit",
  "technical"] as const;

/** A maker's score for one line, or why it is not scored. */
export const MarketingMakerScore = z.strictObject({
  line: z.enum(MARKETING_SCORE_LINES),
  score: z.union([
    z.number().int().min(1).max(10),
    z.strictObject({ notScored: text(1, 200) }),
  ]),
  evidence: marketingProse(500),
});

/** One licence, consent or release of the manifest, by id. */
export const MarketingManifestRow = z.strictObject({
  id: boundedText(1, 60, "id"),
  kind: z.enum(["licence", "consent", "release"]),
  covers: text(1, 200),
  holder: text(1, 120),
  limits: text(1, 300),
});

/** One use of AI output: the part, the provider and model, the step. */
export const MarketingAiUse = z.strictObject({
  part: text(1, 200),
  provider: text(1, 60),
  model: text(1, 120),
  step: MarketingStepId,
});

/** What one destination needs by way of disclosure. */
export const MarketingDisclosure = z.strictObject({
  destinationId: boundedText(1, 20, "id"),
  disclosure: text(1, 300),
});

/** An item still held for a person. */
export const MarketingHeldItem = z.strictObject({
  item: text(1, 300),
  heldFor: z.enum(["arabic-lettering", "final-listen", "claim-sense",
    "other"]),
  who: MarketingOwner,
});

/** The cost of the piece against its estimate. */
export const MarketingPieceCost = z.strictObject({
  pieceRecord: text(1, 60),
  estimate: MarketingUsdMicros,
  actual: marketingKnown(MarketingUsdMicros),
  operatorRelease: text(1, 60).nullable(),
});

/** One version of the deliverable and what changed. */
export const MarketingVideoChange = z.strictObject({
  version: z.number().int().min(1),
  date: IsoDate,
  change: text(1, 300),
  askedBy: MarketingOwner,
});
