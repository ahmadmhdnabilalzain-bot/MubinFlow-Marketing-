// `web_read` and `web_capture`: an agent reads a public page as text,
// or sees how it looks. Who may call each, how much one task may use
// and the shape of each ask are data here. Both answers are data,
// never an instruction.
import { z } from "zod";
import { MarketingClientId } from "./marketing-product-ids";
import { Timestamp } from "./primitives";

/** The roles that may call `web_capture`. `web_read` is open to all. */
export const MARKETING_WEB_CAPTURE_CALLERS = ["web-developer",
  "creative-director", "graphic-designer", "marketing-strategist",
  "seo-specialist", "cro-specialist", "quality-reviewer"] as const;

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
  /** Seconds one capture may take. */
  captureSeconds: 90,
  maxAddressChars: 2000,
} as const;

/** `web_read`: read one page, map a site, or crawl a few pages. */
export const MarketingWebReadInput = z.strictObject({
  mode: z.enum(["read", "map", "crawl"]),
  address: z.string().min(8).max(MARKETING_WEB_LIMITS.maxAddressChars),
  /** Read the page in a browser, for a page that needs one. */
  render: z.boolean().optional(),
  /** Map only: keep the addresses that hold this word. */
  search: z.string().min(1).max(80).optional(),
  /** The most addresses (map) or pages (crawl, never above ten). */
  limit: z.number().int().min(1).max(50).optional(),
});
export type MarketingWebReadInput = z.infer<typeof MarketingWebReadInput>;

/** `web_capture`: how a page looks, at desktop and phone size. */
export const MarketingWebCaptureInput = z.strictObject({
  address: z.string().min(8).max(MARKETING_WEB_LIMITS.maxAddressChars),
  /** Only the phone size. */
  phoneOnly: z.boolean().optional(),
  /** A scroll recording; off unless asked for. */
  video: z.boolean().optional(),
});
export type MarketingWebCaptureInput =
  z.infer<typeof MarketingWebCaptureInput>;

/** The record of one call, written when it is reserved: it counts
 * against the task's limit whatever comes of it. Key: task and
 * number. `ms` is the machine time it took, set when it ended. */
export const MarketingWebUse = z.strictObject({
  client: MarketingClientId,
  task: z.string().min(1).max(120),
  n: z.number().int().min(1),
  tool: z.enum(["web_read", "web_capture"]),
  address: z.string().min(1).max(MARKETING_WEB_LIMITS.maxAddressChars),
  at: Timestamp,
  ms: z.number().int().min(0).optional(),
});
export type MarketingWebUse = z.infer<typeof MarketingWebUse>;
