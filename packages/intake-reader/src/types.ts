// What the reader works with: the limits as data, the record of each
// file, the seam to the model that sees pictures, and the plan a file
// is turned into before pages are taken or seen.

/** What guards one read: the file's size, and time, so nothing
 * hangs. Pages, rows and fields are never limited (LEDGER 4za), and
 * money never stops a read (LEDGER 4ys): spend is recorded. */
export type ReaderLimits = {
  /** Most bytes in one file. */
  maxBytes: number;
  /** Seconds one question to the model may take. */
  maxSeconds: number;
  /** Seconds all of one file's questions may take together. */
  maxFileSeconds: number;
  /** Pictures in one question; more are asked in further questions,
   * never left out. */
  pagesPerQuestion: number;
  /** What seeing one file is expected to cost, in millionths of a
   * dollar; an expectation only, no cost limit stops the read. */
  maxCostMicros: number;
};

export const DEFAULT_LIMITS: ReaderLimits = {
  maxBytes: 8 * 1024 * 1024, maxSeconds: 90, maxFileSeconds: 900,
  pagesPerQuestion: 20, maxCostMicros: 1_000_000,
};

/** One thing the model is shown: a picture or a one-page PDF. */
export type SeePart = { mediaType: string; data: Uint8Array };

/** What the seam is asked: a strict question, then pictures. */
export type SeeRequest = {
  system: string; prompt: string;
  /** Each part is shown after a text label, in this order. */
  parts: { label: string; part: SeePart | null }[];
  maxCostMicros: number; signal: AbortSignal;
  /** Whose file this is. */
  client: string;
  /** True where the reader can read this reply: a store of answers files
   * it only then. */
  takes: (reply: { text: string }) => boolean;
};

/** What the seam answers: the model's text, who answered, the cost. */
export type SeeReply = {
  text: string; model: string; costMicros: number;
};

/** The model that sees. The real one is the signed-in headless client;
 * tests script it. It may throw. */
export type See = (r: SeeRequest) => Promise<SeeReply>;

/** The kinds of file the reader knows. */
export type FileKind =
  | "text" | "pdf" | "word" | "slides" | "sheet" | "picture"
  | "unknown";

/** A field a paper states, with the page it was read from. */
export type FieldName =
  | "name_en" | "name_ar" | "number" | "authority" | "legal_form"
  | "activity" | "issue_date" | "expiry_date" | "service" | "place"
  | "contact";

export type Field = { field: FieldName; value: string; page: number };

/** How a page was read: taken from the file, or seen as a picture. */
export type Pagewise = { page: number; how: "taken" | "seen" };

/** The record of one file, handed to the caller's sink. */
export type FileRecord = {
  id: string; extension: string; purpose: string; kind: FileKind;
  bytes: number; outcome: "read" | "unsupported" | "unreadable"
  | "image-only";
  pages: Pagewise[]; leftOut: string[]; unreadableMarks: number;
  model: string | null; ms: number; costMicros: number; fields: Field[];
};

/** Where the records go. */
export type ReaderSink = { file: (r: FileRecord) => void };

/** One page of a plan: its text, or the pictures to be seen (`more`
 * holds the pictures of the page after the first). */
export type PagePlan =
  | { n: number; text: string; see?: undefined; more?: undefined }
  | { n: number; text: ""; see: SeePart; more?: SeePart[] };

/** A file turned into pages, before anything is seen. */
export type Plan = {
  kind: FileKind; pages: PagePlan[]; leftOut: string[];
};
