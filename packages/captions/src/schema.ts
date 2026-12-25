import { z } from "zod";

/** The two-letter code of the language spoken (the client's choice). */
export const Language = z.string().regex(/^[a-z]{2}$/);
export type Language = z.infer<typeof Language>;

const Seconds = z.number().finite().nonnegative();

export const Word = z
  .object({
    text: z.string().min(1),
    start: Seconds,
    end: Seconds,
    score: z.number().min(0).max(1).optional(),
  })
  .refine((w) => w.end >= w.start, "a word ends before it starts");
export type Word = z.infer<typeof Word>;

/** What the transcription job returns: one word list per clip. */
export const WordList = z.object({
  version: z.literal(1),
  language: Language,
  engine: z.enum(["whisperx", "faster-whisper"]),
  /** Set when the first engine failed and the fallback ran. */
  fallbackReason: z.string().optional(),
  duration: Seconds,
  words: z.array(Word),
});
export type WordList = z.infer<typeof WordList>;

export const Span = z
  .object({ start: Seconds, end: Seconds })
  .refine((s) => s.end > s.start, "an empty or backwards span");
export type Span = z.infer<typeof Span>;

/** Speech spans from the voice activity job. */
export const SpeechSpans = z.object({
  version: z.literal(1),
  duration: Seconds,
  spans: z.array(Span),
});
export type SpeechSpans = z.infer<typeof SpeechSpans>;

/** The shape `packages/motion-html` captions read. */
export type Cue = { text: string; start: number; end: number };

export const Wer = z.object({
  version: z.literal(1),
  language: Language,
  words: z.number().int().nonnegative(),
  errors: z.number().int().nonnegative(),
  rate: z.number().nonnegative(),
});
export type Wer = z.infer<typeof Wer>;
