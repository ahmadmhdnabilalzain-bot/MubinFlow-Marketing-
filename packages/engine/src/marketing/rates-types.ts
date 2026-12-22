// UAE media rates: the row shape. Every figure carries where it came
// from and the date it was read. The rule is the pack's
// (skills/ppc-specialist/playbooks/media-flowchart.md, read 2026-12-10):
// every CPM is a range (low, planning, high), marked an assumption
// until a quote or an export replaces it; no source, no figure.
// Meta and Google publish no UAE rate card (the Dubai Meta cost guide
// at aliraza.co, read 2026-12-10, says the same), so no row ships
// here: rows come from a rep quote, an export or the client's history.
import {
  MARKETING_RUNAWAY_CHARS, MARKETING_RUNAWAY_ITEMS,
} from "@payroll/contract";
import { z } from "zod";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";

/** Every reason the rate table refuses. */
export const MARKETING_RATE_CODES = [
  "invalid-request", "not-known", "stale", "duplicate",
] as const;
/** A reason the rate table refuses. */
export type MarketingRateCode = (typeof MARKETING_RATE_CODES)[number];
/** A refusal of the rate table. */
export type MarketingRateRefusal = MarketingRefusal<MarketingRateCode>;

/** What a figure stands on, strongest first. */
export const MARKETING_RATE_BASES = [
  "rep-quote", "platform-export", "client-history", "published",
  "assumption",
] as const;
/** The platforms a rate may be for. */
export const MARKETING_RATE_PLATFORMS = [
  "meta", "google-search", "google-display", "youtube", "tiktok",
  "snapchat", "linkedin", "x", "pinterest", "creators",
] as const;
/** What the rate is paid per. */
export const MARKETING_RATE_METRICS = ["cpm", "cpc", "cpl", "cpv"] as const;

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((s) => !Number.isNaN(Date.parse(`${s}T00:00:00Z`)),
    { message: "a real calendar date, YYYY-MM-DD" });

/** One dated rate row, in dirhams. */
export const MarketingRateRow = z.strictObject({
  id: z.string().min(1).max(MARKETING_RUNAWAY_ITEMS),
  platform: z.enum(MARKETING_RATE_PLATFORMS),
  metric: z.enum(MARKETING_RATE_METRICS),
  /** The objective or placement, when the rate depends on it. */
  segment: z.string().min(1).max(MARKETING_RUNAWAY_ITEMS).optional(),
  low: z.number().positive(),
  planning: z.number().positive(),
  high: z.number().positive(),
  basis: z.enum(MARKETING_RATE_BASES),
  /** Where it was read: a page, a quote reference, an export name. */
  source: z.string().min(3).max(MARKETING_RUNAWAY_CHARS),
  /** The date the source was read or the quote given. */
  dateRead: day,
  /** The last day the figure may be used without a fresh read. */
  validUntil: day.optional(),
}).refine((r) => r.low <= r.planning && r.planning <= r.high, {
  message: "low, planning and high are in order, low the smallest",
});
/** A rate row as written. */
export type MarketingRateRowInput = z.input<typeof MarketingRateRow>;
/** A rate row as read. */
export type MarketingRate = z.infer<typeof MarketingRateRow>;

/** The refusal for a rate input. */
export function rateRefuse(code: MarketingRateCode, message: string):
  MarketingRateRefusal {
  return marketingRefuse(code, message);
}
