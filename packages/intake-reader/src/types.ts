// What the reader works with: the limits as data, the record of each
// file, the seam to the model that sees pictures, and the plan a file
// is turned into before pages are taken or seen.

/** Limits for one file and for one intake. Data, so a caller can set
 * them and a test can lower them. */
export type ReaderLimits = {
  /** Most pages read from one file. */
  maxPages: number;
  /** Most bytes in one file. */
  maxBytes: number;
  /** Seconds one file may take, model included. */
  maxSeconds: number;
  /** What seeing one file is expected to cost, in millionths of a
   * dollar; an expectation only, no cost limit stops the read (4ui). */
  maxCostMicros: number;
  /** Most pages seen by the model in one intake. */
  maxSeenPagesPerIntake: number;
  /** What one intake is expected to cost, in millionths of a dollar;
   * an expectation only (LEDGER 4ui). */
  maxCostMicrosPerIntake: number;
  /** Most spreadsheet rows read from one sheet. */
  maxRows: number;
};

export const DEFAULT_LIMITS: ReaderLimits = {
  maxPages: 20, maxBytes: 8 * 1024 * 1024, maxSeconds: 90,
  maxCostMicros: 1_000_000, maxSeenPagesPerIntake: 40,
  maxCostMicrosPerIntake: 3_000_000, maxRows: 500,
};

/** One thing the model is shown: a picture or a one-page PDF. */
export type SeePart = { mediaType: string; data: Uint8Array };

/** What the seam is asked: a strict question, then pictures. */
export type SeeRequest = {
  system: string; prompt: string;
  /** Each part is shown after a text label, in this order. */
  parts: { label: string; part: SeePart | null }[];
  maxCostMicros: number; signal: AbortSignal;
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

/** One page of a plan: its text, or the pictures to be seen. */
export type PagePlan =
  | { n: number; text: string; see?: undefined }
  | { n: number; text: ""; see: SeePart };

/** A file turned into pages, before anything is seen. */
export type Plan = {
  kind: FileKind; pages: PagePlan[]; leftOut: string[];
};
