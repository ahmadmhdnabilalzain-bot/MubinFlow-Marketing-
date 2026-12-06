// The analysis of a media file: fourteen parts, each marked present
// or missing so that "not checked" is never read as "pass".
import { z } from "zod";
import { Id, Timestamp, text } from "./primitives";
import {
  MarketingClientId,
  MarketingFileRef,
  MarketingUsdMicros,
  marketingData,
} from "./marketing-product-ids";

const ms = z.number().int().min(0);
const unit = z.number().min(0).max(1);

/** A part of an analysis: its data, or why it is missing. */
function part<S extends z.ZodRawShape>(shape: S) {
  return z.discriminatedUnion("status", [
    z.strictObject({ status: z.literal("present"), ...shape }),
    z.strictObject({ status: z.literal("missing"), why: text(1, 200) }),
  ]);
}

const Range = z.strictObject({ startMs: ms, endMs: ms })
  .refine((r) => r.endMs >= r.startMs,
    { message: "the range ends after it starts", path: ["endMs"] });

/** The fixed list of questions the viewer answers about a file. */
export const MarketingViewerQuestionId = z.enum([
  "motion", "artefacts", "lips-and-sound", "product-true",
  "names-and-prices-said", "voice-tone", "music-mood-and-tempo",
  "words-on-screen-readable",
]);
export type MarketingViewerQuestionId =
  z.infer<typeof MarketingViewerQuestionId>;

/** The viewer's report on one file: answers, how sure, which time. */
export const MarketingViewerReport = z.strictObject({
  file: MarketingFileRef,
  model: text(1, 80),
  answers: z.array(z.strictObject({
    question: MarketingViewerQuestionId,
    answerData: marketingData(1000),
    confidence: unit,
    range: Range,
  })).min(1).refine(
    (a) => new Set(a.map((x) => x.question)).size === a.length,
    { message: "one answer to each question" }),
  cost: MarketingUsdMicros,
  reportedAt: Timestamp,
});
export type MarketingViewerReport = z.infer<typeof MarketingViewerReport>;

const dB = z.number().min(-200).max(20);

const Parts = {
  transcript: part({ lines: z.array(z.strictObject({
    startMs: ms, endMs: ms, speaker: text(1, 40),
    textData: marketingData(1000), confidence: unit,
  })) }),
  frames: part({ frames: z.array(z.strictObject({
    ref: MarketingFileRef, atMs: ms,
    role: z.enum(["first", "last", "shot", "sample"]),
  })) }),
  shotBoundaries: part({ cuts: z.array(z.strictObject({
    atMs: ms, score: z.number().min(0),
  })), detector: text(1, 80) }),
  loudness: part({ clips: z.array(z.strictObject({
    clip: text(1, 80), integratedLufs: dB, truePeakDbtp: dB,
    rangeLu: z.number().min(0),
  })) }),
  clippingAndSilence: part({
    clipping: z.array(Range),
    silences: z.array(z.strictObject({
      startMs: ms, lengthMs: ms, levelDbfs: dB,
    })),
  }),
  technical: part({
    container: text(1, 40), durationMs: ms,
    video: z.strictObject({
      codec: text(1, 40), width: z.number().int().min(1),
      height: z.number().int().min(1),
      frameRate: z.number().positive(), scan: text(1, 20),
      pixelFormat: text(1, 40), primaries: text(1, 40),
      transfer: text(1, 40), matrix: text(1, 40), range: text(1, 20),
      startMs: z.number().int(),
    }).optional(),
    audio: z.strictObject({
      codec: text(1, 40), channels: z.number().int().min(1),
      sampleRateHz: z.number().int().min(8000), bitDepth: z.number()
        .int().min(8).optional(), startMs: z.number().int(),
    }).optional(),
  }),
  scopes: part({ shots: z.array(z.strictObject({
    shot: z.number().int().min(0), lumaMin: unit, lumaMax: unit,
    lumaAvg: unit, chromaSkin: unit.optional(),
    chromaNeutral: unit.optional(),
  })) }),
  monoSumLoudness: part({ integratedLufs: dB }),
  soundToPictureOffset: part({
    offsetMs: z.number(), method: z.enum(["clap", "slate", "correlation"]),
  }),
  cutDifferences: part({
    scores: z.array(z.strictObject({ atMs: ms, score: z.number().min(0) })),
    shortShots: z.array(z.strictObject({
      shot: z.number().int().min(0), frames: z.number().int().min(1),
    })),
    minFrames: z.number().int().min(1),
  }),
  speechRate: part({ takes: z.array(z.strictObject({
    take: text(1, 80), wordsPerSecond: z.number().min(0),
    pausesMs: z.array(ms),
  })) }),
  stemLevels: part({
    voiceLufs: dB.optional(), musicLufs: dB.optional(),
    effectsLufs: dB.optional(),
  }),
  luminance: part({
    perFrame: z.array(unit).min(1).max(200000),
    flashes: z.array(z.strictObject({ atMs: ms, changedShare: unit })),
    flashesPerSecondMax: z.number().min(0),
  }),
  viewerReport: part({ report: MarketingViewerReport }),
};

/** The analysis of one file: the twelve inputs and two more. */
export const MarketingAnalysis = z.strictObject({
  id: Id,
  client: MarketingClientId,
  file: MarketingFileRef,
  analysedAt: Timestamp,
  parts: z.strictObject(Parts),
});
export type MarketingAnalysis = z.infer<typeof MarketingAnalysis>;

/** What an Arabic check looked at, by which check, with what result. */
export const MarketingArabicCheck = z.strictObject({
  id: Id,
  client: MarketingClientId,
  piece: Id,
  subject: z.enum(["words", "speech"]),
  check: z.enum([
    "grammar-and-agreement", "register", "numerals", "mixed-direction",
    "back-translation", "speech-transcript", "viewer-listening",
    "brand-sheet",
  ]),
  checker: text(1, 80),
  result: z.enum(["passed", "failed", "unsure"]),
  evidenceData: marketingData(2000),
  checkedAt: Timestamp,
});
export type MarketingArabicCheck = z.infer<typeof MarketingArabicCheck>;
