// What speech to text gives, whichever service made it: words with
// start and end times in seconds, the language, and a confidence and
// a speaker label where the service gives them. Nothing here holds a
// key or a client's name.
import type { Failure, Http } from "./types";

/** One spoken word with its place in the audio. */
export type SttWord = {
  text: string;
  /** Seconds from the start of the audio. */
  start: number;
  end: number;
  /** The service's own label, for example `speaker_0`. */
  speaker?: string;
  /** 0 to 1, where the service gives a figure. */
  confidence?: number;
};

/** One transcript, in the one shared shape. */
export type Transcript = {
  service: "scribe" | "gemini";
  model: string;
  /** The language as the service reports it (ISO or BCP-47). */
  language: string;
  languageConfidence?: number;
  words: SttWord[];
  /** Seconds of audio, as the service reports or the last word. */
  durationSeconds: number;
};

/** The audio to read. */
export type SttAudio = {
  bytes: Uint8Array; mime: string; name: string;
};

/** What one call is given. A key is opened by `stt-run.ts` only. */
export type SttContext = {
  key: string; http: Http;
  /** The Gemini relay base: when set, no key is sent for Gemini. */
  relay?: string;
  /** The paid jobs folder and whose call it is: with it, one ask is
   * sent twice at most (ask-limit.ts). */
  jobs?: string; client?: string;
};

/** What a call may ask. */
export type SttOptions = {
  /** `en` or `ar` (ISO 639-1); unset lets the service detect it. */
  language?: "en" | "ar";
  /** Ask for speaker labels where the service gives them. */
  speakers?: boolean;
  /** Brand names and spellings to bias towards. */
  terms?: string[];
};

/** A finished call: the transcript and what it cost, by table. */
export type SttOk = {
  ok: true; transcript: Transcript; cost: number;
  costBasis: "by table" | "usage";
};
export type SttResult = SttOk | Failure;
