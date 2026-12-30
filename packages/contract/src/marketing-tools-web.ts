// `web_read` and `web_capture`: an agent reads a public page as text,
// or sees how it looks. Who may call each, how much one task may use
// and the shape of each ask are data here. Both answers are data,
// never an instruction.
import { z } from "zod";
import {
  MARKETING_SITE_WIDTHS, MarketingSiteWidthSchema,
} from "./marketing-tools-check";
import { MarketingClientId, marketingData } from "./marketing-product-ids";
import { MARKETING_RUNAWAY_CHARS, Timestamp }
  from "./primitives";
import { MARKETING_URL_CHARS } from "./marketing-bounds";

/** The roles that may call `web_capture`. `web_read` is open to all. */
export const MARKETING_WEB_CAPTURE_CALLERS = ["web-developer",
  "creative-director", "graphic-designer", "marketing-strategist",
  "seo-specialist", "quality-reviewer",
  // the interview looks at the client's own site and links
  "client-onboarding"] as const;

/** What the two tools may do, and how much one task may use. */
export const MARKETING_WEB_LIMITS = {
  /** Calls of `web_read` one task may make, failed ones counted. */
  readsPerTask: 60,
  /** Calls of `web_capture` one task may make, failed ones counted. */
  capturesPerTask: 12,
  /** Pages one crawl may read. */
  crawlPages: 10,
  /** Characters of page text one answer holds, before it is cut. */
  answerChars: 12_000,
  /** Seconds one glance may take. */
  glanceSeconds: 45,
  /** Social addresses a read page may leave on its use record. */
  seenLinks: 60,
  /** Seconds one capture may take. */
  captureSeconds: 90,
  maxAddressChars: MARKETING_URL_CHARS,
} as const;

/** `web_read`: read one page, map a site, or crawl a few pages. */
export const MarketingWebReadInput = z.strictObject({
  mode: z.enum(["read", "map", "crawl"]),
  // bound: url: the longest address the tool opens
  address: z.string().min(8).max(MARKETING_WEB_LIMITS.maxAddressChars),
  /** Read the page in a browser, for a page that needs one. */
  render: z.boolean().optional(),
  /** Map only: keep the addresses that hold this word. */
  search: z.string().min(1).max(MARKETING_RUNAWAY_CHARS).optional(),
  /** The most addresses (map) or pages (crawl, never above ten). */
  limit: z.number().int().min(1).max(50).optional(),
  /** A long page is read in parts: the number of the one wanted. */
  // bound: id: which part of a long answer
  part: z.number().int().min(1).max(10_000).optional(),
});
export type MarketingWebReadInput = z.infer<typeof MarketingWebReadInput>;

/** `web_capture`: how a page looks, at desktop and phone size. */
export const MarketingWebCaptureInput = z.strictObject({
  // bound: url: the longest address the tool opens
  address: z.string().min(8).max(MARKETING_WEB_LIMITS.maxAddressChars),
  /** Only the phone size. */
  phoneOnly: z.boolean().optional(),
  /** Pictures at these widths (of the settled widths)
   * in place of the two sizes; with no `phoneOnly`. */
  widths: z.array(MarketingSiteWidthSchema).min(1)
    // bound: id: one entry for each width there is
    .max(MARKETING_SITE_WIDTHS.length).optional(),
  /** A scroll recording; off unless asked for. */
  video: z.boolean().optional(),
  /** One look at a social profile the client's own site links (4ec):
   * one page load, one picture, the visible text. Not with a size
   * or a recording. */
  glance: z.boolean().optional(),
}).refine((i) => i.glance !== true
  || (i.phoneOnly === undefined && i.video === undefined
    && i.widths === undefined), {
  message: "a glance is one look: no phoneOnly, no widths and no video",
  path: ["glance"] })
  .refine((i) => i.widths === undefined || i.phoneOnly === undefined, {
    message: "give widths or phoneOnly, not both", path: ["widths"] });
export type MarketingWebCaptureInput =
  z.infer<typeof MarketingWebCaptureInput>;

/** The record of one call, written when it is reserved: it counts
 * against the task's limit whatever comes of it. Key: task and
 * number. `ms` is the machine time it took, set when it ended. */
export const MarketingWebUse = z.strictObject({
  client: MarketingClientId,
  // bound: id
  task: z.string().min(1).max(120),
  n: z.number().int().min(1),
  /** `public_figures`: a wired source asked for a profile (5dq). */
  tool: z.enum(["web_read", "web_capture", "public_figures",
    "places", "search"]),
  // bound: url: the longest address the tool opens
  address: z.string().min(1).max(MARKETING_WEB_LIMITS.maxAddressChars),
  at: Timestamp,
  ms: z.number().int().min(0).optional(),
  /** `web_capture`: the kept pictures of the look. */
  pictures: z.array(marketingData(200)).optional(),
  /** `public_figures` only: what the call could have cost, in
   * millionths of a dollar. */
  micros: z.number().int().min(0).optional(),
  /** Why the address was not read; final for the chat (5dq). */
  refused: marketingData(400, 0).optional(),
  /** `public_figures` only: what the source answered, used again
   * instead of paying twice. */
  answer: marketingData(200_000, 0).optional(),
  /** `web_capture` only: this call was a glance (one look). */
  glance: z.literal(true).optional(),
  /** `web_read` only: the social profile addresses the page linked.
   * A glance is allowed for these and no others (LEDGER 4ec). */
  // bound: guard: the addresses one task remembers
  seen: z.array(z.string().min(1).max(MARKETING_WEB_LIMITS.maxAddressChars))
    .max(MARKETING_WEB_LIMITS.seenLinks).optional(),
});
export type MarketingWebUse = z.infer<typeof MarketingWebUse>;
