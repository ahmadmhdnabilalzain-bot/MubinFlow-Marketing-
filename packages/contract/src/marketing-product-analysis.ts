// The analysis of a media file: fourteen parts, each marked present
// or missing so that "not checked" is never read as "pass".
import { z } from "zod";
import { Timestamp, text } from "./primitives";
import { MarketingId } from "./marketing-id";
import {
  MarketingClientId,
  MarketingFileRef,
  MarketingUsdMicros,
  marketingData,
} from "./marketing-product-ids";
import { boundedText } from "./marketing-bounds";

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
  "words-on-screen-readable", "about-after-two-seconds",
  "first-frame-stops-a-scroll", "one-thing-remembered",
]);
export type MarketingViewerQuestionId =
  z.infer<typeof MarketingViewerQuestionId>;

const Answered = z.strictObject({
  question: MarketingViewerQuestionId,
  result: z.literal("answered"),
  problemFound: z.boolean(),
  answerData: marketingData(1000),
  confidence: unit,
  range: Range,
});
const NotApplicable = z.strictObject({
  question: MarketingViewerQuestionId,
  result: z.literal("not-applicable"),
  reasonData: marketingData(300),
});
/** The viewer could not judge it (it cannot hear, it is off, the
 * question was beyond it). Never read as passed or as not applicable. */
const NotAnswered = z.strictObject({
  question: MarketingViewerQuestionId,
  result: z.literal("not-answered"),
  reasonData: marketingData(300),
});
const ALL_QUESTIONS = MarketingViewerQuestionId.options;

/** The viewer's report on one file: every question answered, or
 * marked not applicable (it does not apply to the file) or not
 * answered (the viewer could not judge it); how sure; which time
 * range. Key: the file. */
export const MarketingViewerReport = z.strictObject({
  file: MarketingFileRef,
  model: boundedText(1, 80, "id"),
  answers: z.array(z.discriminatedUnion("result",
    [Answered, NotApplicable, NotAnswered])).superRefine((a, ctx) => {
    const got = a.map((x) => x.question);
    if (new Set(got).size !== got.length || got.length !== ALL_QUESTIONS.length
      || !ALL_QUESTIONS.every((q) => got.includes(q))) {
      ctx.addIssue({ code: "custom", path: [],
        message: "every question, once each" });
    }
  }),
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
    clicksFoundMs: z.array(ms).optional(),
    silences: z.array(z.strictObject({
      startMs: ms, lengthMs: ms, levelDbfs: dB,
    })),
  }),
  technical: part({
    container: boundedText(1, 40, "id"), durationMs: ms,
    bitRateKbps: z.number().int().min(1).optional(),
    frameRateMode: z.enum(["constant", "variable"]).optional(),
    fastStart: z.boolean().optional(),
    channelLayout: boundedText(1, 40, "id").optional(),
    video: z.strictObject({
      codec: boundedText(1, 40, "id"), width: z.number().int().min(1),
      height: z.number().int().min(1),
      frameRate: z.number().positive(), scan: text(1, 20),
      pixelFormat: boundedText(1, 40, "id"), primaries: boundedText(1, 40,
        "id"),
      transfer: boundedText(1, 40, "id"), matrix: boundedText(1, 40, "id"),
        range: text(1, 20),
      startMs: z.number().int(),
    }).optional(),
    audio: z.strictObject({
      codec: boundedText(1, 40, "id"), channels: z.number().int().min(1),
      sampleRateHz: z.number().int().min(8000), bitDepth: z.number()
        .int().min(8).optional(), startMs: z.number().int(),
    }).optional(),
  }),
  scopes: part({
    luminanceHistogram: z.array(z.number().min(0)).max(256).optional(),
    shadowNoise: unit.optional(),
    shots: z.array(z.strictObject({
      shot: z.number().int().min(0), lumaMin: unit, lumaMax: unit,
      lumaAvg: unit, chromaSkin: unit.optional(),
      chromaNeutral: unit.optional(),
    })),
  }),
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
    monoSumLufs: z.strictObject({
      voice: dB.optional(), music: dB.optional(), effects: dB.optional(),
    }).optional(),
    spectrumRef: MarketingFileRef.optional(),
  }),
  luminance: part({
    // bound: guard: the frames one analysis can hold
    perFrame: z.array(unit).min(1).max(200000),
    flashes: z.array(z.strictObject({ atMs: ms, changedShare: unit })),
    flashesPerSecondMax: z.number().min(0),
  }),
  viewerReport: part({ report: MarketingViewerReport }),
};

/** The analysis of one file: the twelve inputs and two more. The
 * viewer's report inside it is for the same file. Key: its id. */
export const MarketingAnalysis = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  file: MarketingFileRef,
  analysedAt: Timestamp,
  parts: z.strictObject(Parts),
}).superRefine((a, ctx) => {
  const v = a.parts.viewerReport;
  if (v.status === "present" && v.report.file !== a.file) {
    ctx.addIssue({ code: "custom",
      path: ["parts", "viewerReport", "report", "file"],
      message: "the report is for the file analysed" });
  }
});
export type MarketingAnalysis = z.infer<typeof MarketingAnalysis>;

/** What an Arabic check looked at, by which check, with what result.
 * Key: its id. */
export const MarketingArabicCheck = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  piece: MarketingId,
  subject: z.enum(["words", "speech"]),
  check: z.enum([
    "grammar-and-agreement", "register", "numerals", "mixed-direction",
    "back-translation", "speech-transcript", "viewer-listening",
    "brand-sheet", "lettering", "client-confirmation",
  ]),
  checker: text(1, 80),
  result: z.enum(["passed", "failed", "unsure"]),
  evidenceData: marketingData(2000),
  checkedAt: Timestamp,
});
export type MarketingArabicCheck = z.infer<typeof MarketingArabicCheck>;
