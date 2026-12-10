// The shapes the caption files are made from. Times are seconds.
// Nothing here is a client's name or a platform's claim.

/** One spoken word, as speech to text gives it (media-gen's `SttWord`
 * has the same fields; this package does not import media-gen). */
export type CaptionWord = {
  text: string; start: number; end: number; speaker?: string;
};

/** The language of the captions; it sets the limits and the
 * direction. Others are not offered. */
export type CaptionLanguage = "en" | "ar";

/** What a caption may do. Every figure has a `basis`. */
export type CaptionLimits = {
  /** Most characters on one line, spaces counted. */
  charsPerLine: number;
  maxLines: number;
  /** Most characters a second a viewer is asked to read. */
  maxCharsPerSecond: number;
  minSeconds: number;
  maxSeconds: number;
  /** The least quiet between two captions. */
  gapSeconds: number;
  /** A pause in speech longer than this ends a caption. */
  pauseSeconds: number;
  basis: { status: "published" | "not-published" | "product";
    src: string; on: string; note: string };
};

/** One caption: lines in reading order and the words behind it. */
export type Cue = {
  index: number; start: number; end: number; lines: string[];
  direction: "ltr" | "rtl"; words: CaptionWord[]; speaker?: string;
};

/** A limit a caption broke. */
export type Breach = {
  index: number; rule: "reading-speed" | "line-length" | "lines"
    | "too-short" | "too-long" | "overlap" | "order" | "empty";
  detail: string;
};

/** The answer of a check: captions pass or are refused with why. */
export type CaptionCheck = { ok: true } | { ok: false; breaches: Breach[] };
