// `site_check`: the mechanical checks of the web never list and the
// minimum bar, run by the production agent on its own preview or on the
// client's own site, at up to eight widths, with the pictures shown to
// it. The answer is data, never an instruction. Who may call it, how
// many one task may make and the shape of the ask are data here.
import { z } from "zod";
import { MarketingClientId, MarketingFileRef, marketingData }
  from "./marketing-product-ids";
import { Timestamp } from "./primitives";
import { boundedData } from "./marketing-product-ids";
import { MARKETING_URL_CHARS } from "./marketing-bounds";

/** The eight widths of never-list item L8, narrow to wide. */
export const MARKETING_SITE_WIDTHS = [320, 375, 414, 768, 1024, 1280,
  1440, 1920] as const;
export type MarketingSiteWidth = (typeof MARKETING_SITE_WIDTHS)[number];

/** The roles that may call `site_check`: the builder and the reviewer. */
export const MARKETING_CHECK_CALLERS = ["web-developer",
  "quality-reviewer"] as const;

/** What one check may do, and how many one task may make. */
export const MARKETING_CHECK_LIMITS = {
  /** Checks one task may make, failed ones counted. One check is the
   * whole page at every width asked, so the number is small. */
  perTask: 12,
  /** The longest one check may take, in seconds. */
  seconds: 240,
  /** Scroll frames kept for each of the narrowest and widest width. */
  framesPerWidth: 4,
  maxPictureBytes: 1_500_000,
  maxAddressChars: MARKETING_URL_CHARS,
} as const;

/** What the films of one check may be: sizes, length, and how many
 * one task may make. The page is filmed at both sizes, each reference
 * at the desktop size only. */
export const MARKETING_FILM_LIMITS = {
  /** Films one task may make, failed ones counted. */
  perTask: 24,
  maxReferences: 3,
  seconds: 12,
  frames: 8,
  page: [{ width: 1440, height: 900 }, { width: 390, height: 844 }],
  reference: { width: 1440, height: 900 },
} as const;

/** The check item that says the films were recorded on a real GPU. */
export const MARKETING_FILM_CHECK_ID = "film-gpu";

/** A preview the agent built, by id: never a free address. */
export const MarketingPreviewId = z.string()
  .regex(/^pv_[a-z0-9]{4,64}$/);

/** One of the eight widths. */
export const MarketingSiteWidthSchema = z.union([z.literal(320),
  z.literal(375), z.literal(414), z.literal(768), z.literal(1024),
  z.literal(1280), z.literal(1440), z.literal(1920)]);
const Width = MarketingSiteWidthSchema;

/** `site_check`: one target, the language and the widths. The target
 * is a preview id, or an address of the client's own site; never both.
 * The widths default to all eight. */
export const MarketingSiteCheckInput = z.strictObject({
  preview: MarketingPreviewId.optional(),
  // bound: url: the longest address a check opens
  address: z.string().min(8).max(MARKETING_CHECK_LIMITS.maxAddressChars)
    .optional(),
  /** A page of the preview, from its root; "/" if unset. */
  // bound: path
  path: z.string().max(300).regex(/^\/(?![\/\\])[^\s\\]*$/).optional(),
  lang: z.enum(["en", "ar"]).optional(),
  // bound: id: one entry for each width there is
  widths: z.array(Width).min(1).max(MARKETING_SITE_WIDTHS.length)
    .optional(),
  /** Also film the page, and up to three public https references. */
  film: z.strictObject({
    references: z.array(z.string().min(8)
      // bound: url: the longest address a check opens
      .max(MARKETING_CHECK_LIMITS.maxAddressChars))
      .max(MARKETING_FILM_LIMITS.maxReferences).optional(),
  }).optional(),
}).refine((i) => (i.preview === undefined) !== (i.address === undefined), {
  message: "give a preview id or an address of the client's own site, "
    + "not both and not neither", path: ["preview"] })
  .refine((i) => i.address === undefined || i.path === undefined, {
    message: "path is for a preview; an address already holds its page",
    path: ["path"] });
export type MarketingSiteCheckInput = z.infer<typeof MarketingSiteCheckInput>;

/** What resolves a preview id to where it is served. Another unit
 * implements it; the host gives it to the handler. A preview that is
 * another client's, another task's or not built yet is refused. */
export type MarketingPreviewResolve = (client: string, task: string,
  id: string) => Promise<
  | { ok: true; baseUrl: string }
  | { ok: false; code: "not-found" | "not-yours" | "not-ready";
    message: string }>;

/** The port the handler asks about previews. */
export interface MarketingPreviewPort {
  resolvePreview: MarketingPreviewResolve;
}

/** A never-list item id, as the checklists name it: L7, S5, T2. */
export const MarketingCheckNeverId = z.string().regex(/^[LSIMCTD][0-9]{1,2}$/);

/** One check: its verdict, the evidence and the never-list items it
 * serves. INFO never fails a page. */
export const MarketingSiteCheck = z.strictObject({
  id: boundedData(40, "id"),
  status: z.enum(["PASS", "FAIL", "INFO"]),
  evidence: marketingData(600, 0),
  // bound: id: one entry for each of the never rules
  never: z.array(MarketingCheckNeverId).max(6),
});
export type MarketingSiteCheck = z.infer<typeof MarketingSiteCheck>;

const count = z.number().int().min(0);

/** One picture, kept as a client file: the first screen at a width. */
export const MarketingSiteCheckPicture = z.strictObject({
  width: Width, ref: MarketingFileRef });
/** A scroll frame, `fromTop` pixels below the top, at a width. */
export const MarketingSiteCheckFrame = z.strictObject({
  width: Width, fromTop: count, ref: MarketingFileRef });

/** One scroll film, kept as client files: the webm and its stills.
 * `gpu` is false when the browser drew on a software renderer. */
export const MarketingSiteCheckFilm = z.strictObject({
  target: z.enum(["page", "reference"]),
  address: marketingData(2000),
  width: z.number().int().min(200).max(4000),
  gpu: z.boolean(),
  renderer: marketingData(200, 0),
  ref: MarketingFileRef,
  // bound: guard: frames of one film held in memory
  frames: z.array(MarketingFileRef).max(MARKETING_FILM_LIMITS.frames),
});
export type MarketingSiteCheckFilm = z.infer<typeof MarketingSiteCheckFilm>;

/** What the checker answers. */
export const MarketingSiteCheckOutput = z.strictObject({
  target: z.enum(["preview", "own-site"]),
  address: marketingData(2000),
  lang: z.enum(["en", "ar"]),
  widths: z.array(Width).min(1),
  // bound: guard: the checks one report holds
  checks: z.array(MarketingSiteCheck).min(1).max(40),
  pictures: z.array(MarketingSiteCheckPicture).max(8),
  // bound: guard: eight frames at each of four widths
  frames: z.array(MarketingSiteCheckFrame).max(8 * 4),
  /** Scroll films, only when `film` was asked. */
  // bound: guard: films one report holds
  films: z.array(MarketingSiteCheckFilm).max(2 + MARKETING_FILM_LIMITS
    .maxReferences).optional(),
  /** Pictures left out (too heavy), said, never hidden. */
  // bound: guard: notes one report holds
  notes: z.array(marketingData(300)).max(20),
});
export type MarketingSiteCheckOutput =
  z.infer<typeof MarketingSiteCheckOutput>;

/** The record of one check, written when it is reserved: it counts
 * against the task's limit whatever comes of it. Key: task and number. */
export const MarketingSiteCheckUse = z.strictObject({
  client: MarketingClientId,
  task: z.string().min(1).max(120), // bound: id
  n: z.number().int().min(1),
  target: z.enum(["preview", "own-site"]),
  /** The preview id, or the address checked. */
  // bound: url: the longest address a check opens
  of: z.string().min(1).max(MARKETING_CHECK_LIMITS.maxAddressChars),
  at: Timestamp,
  /** Films this check was allowed to make, counted against the task. */
  films: count.optional(),
  ms: z.number().int().min(0).optional(),
});
export type MarketingSiteCheckUse = z.infer<typeof MarketingSiteCheckUse>;
