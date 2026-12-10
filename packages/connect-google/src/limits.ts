// Limits, prices and what each page said about the key, as data. Each
// figure carries the address it was read at and the day. A table
// older than `maxAgeDays` makes an estimate refuse.
import type { Service } from "./keys";

export type Cited = { address: string; readOn: string };

/** Does the service read the key from X-Goog-Api-Key? Only a page that
 * says so makes it true; for the others the adapters refuse unless
 * the host sets it after the live proof. */
export const HEADER_READ: Record<Service, Cited & { read: boolean;
  said: string }> = {
  places: { read: true, readOn: "2026-12-06",
    address: "https://developers.google.com/maps/documentation/places"
      + "/web-service/text-search",
    said: "the Text Search page shows the X-Goog-Api-Key header" },
  youtube: { read: false, readOn: "2026-12-06",
    address: "https://developers.google.com/youtube/v3/docs/channels/"
      + "list",
    said: "not found: the YouTube pages show only the key= parameter" },
  pagespeed: { read: false, readOn: "2026-12-06",
    address: "https://developers.google.com/speed/docs/insights/v5/"
      + "get-started",
    said: "not found: the PageSpeed pages show only the key= "
      + "parameter" },
};

/** Places Text Search (New). */
export const PLACES_LIMITS = {
  address: "https://developers.google.com/maps/documentation/places/"
    + "web-service/text-search",
  readOn: "2026-12-06",
  /** Results a page may hold (pageSize 1 to 20). */
  pageSize: 20,
  /** Results across all pages, "subject to change" says the page. */
  maxResults: 60,
  maxPages: 3,
  /** Enterprise SKU (rating, count, price level, website): the first
   * price tier for 1,000 requests, and the free requests a month. */
  priceAddress: "https://developers.google.com/maps/billing-and-"
    + "pricing/pricing",
  priceReadOn: "2026-12-06",
  usdPerThousandRequests: 35.0,
  freeRequestsAMonth: 1000,
};

/** YouTube Data API quota. */
export const YOUTUBE_LIMITS = {
  address: "https://developers.google.com/youtube/v3/"
    + "determine_quota_cost",
  readOn: "2026-12-06",
  /** The cost of one list call of channels, playlistItems, videos. */
  unitsAList: 1,
  /** The default daily allowance for all other endpoints. */
  unitsADay: 10000,
  /** Largest page of each list (0 to 50), and ids a videos call takes
   * (50 on the channels page; the videos page was read for the part
   * names only). */
  pageSize: 50,
  /** `search.list` has its own bucket, apart from the shared 10,000
   * units: 100 calls a day for the project, 1 each. */
  searchCallsADay: 100,
  /** `videos.batchGetStats` has its own bucket too: 1 unit a call,
   * 10,000 calls a day, 600 a minute; up to 50 ids a call. */
  batchCallsADay: 10000,
  batchIds: 50,
  /** Public statistics may be stored 30 calendar days at most. */
  storeDays: 30,
  storeAddress: "https://developers.google.com/youtube/terms/"
    + "developer-policies",
  storeReadOn: "2026-12-10",
};

/** PageSpeed Insights. */
export const PAGESPEED_LIMITS = {
  address: "https://developers.google.com/speed/docs/insights/v5/"
    + "get-started",
  readOn: "2026-12-06",
  /** The page says it works with or without a key. */
  keyOptional: true,
  /** The page plans to stop giving real-visitor data in this API. */
  fieldDataPlannedToStop: true,
};

/** Days between two ISO dates (UTC). */
export function ageDays(readOn: string, today: string): number {
  return Math.floor((Date.parse(today) - Date.parse(readOn)) / 864e5);
}

/** The cost of `pages` Text Search calls, or a refusal when the table
 * is older than `maxAgeDays`. Money is in US dollars as the page
 * lists it; the free requests are not taken off. */
export function estimatePlaces(pages: number, today: string,
  maxAgeDays = 45):
{ ok: true; usd: number; priceReadOn: string }
| { ok: false; message: string } {
  const L = PLACES_LIMITS;
  if (ageDays(L.priceReadOn, today) > maxAgeDays) {
    return { ok: false, message: `the Places price table was read on ${
      L.priceReadOn}, more than ${maxAgeDays} days ago: read it again` };
  }
  return { ok: true, priceReadOn: L.priceReadOn,
    usd: Math.ceil(pages * L.usdPerThousandRequests * 1000) / 1e6 };
}

/** What a YouTube plan costs, bucket by bucket: `search.list` and
 * `videos.batchGetStats` are never added to the shared units. */
export function estimateYoutube(p: { shared?: number; searches?: number;
  batches?: number }): { sharedUnits: number; searchCalls: number;
  batchCalls: number; fits: boolean; showFirst: boolean } {
  const L = YOUTUBE_LIMITS;
  const n = (v: number | undefined) => v !== undefined && v > 0
    ? Math.ceil(v) : 0;
  const sharedUnits = n(p.shared), searchCalls = n(p.searches);
  const batchCalls = n(p.batches);
  return { sharedUnits, searchCalls, batchCalls,
    fits: sharedUnits <= L.unitsADay && searchCalls <= L.searchCallsADay
      && batchCalls <= L.batchCallsADay,
    // The pack's rule: over 1,000 units or over 20 searches is shown
    // to a person with the figure before it runs.
    showFirst: sharedUnits > 1000 || searchCalls > 20 };
}

/** The last day a YouTube read may be kept: 30 days after it. */
export function youtubeKeepUntil(readAt: string): string {
  const t = Date.parse(readAt);
  if (!Number.isFinite(t)) return "";
  return new Date(t + YOUTUBE_LIMITS.storeDays * 864e5).toISOString()
    .slice(0, 10);
}

/** May a stored YouTube read still be kept on `today`? Not past 30
 * days; a read with no valid date is not kept. */
export function youtubeKeepable(readAt: string, today: string): boolean {
  const k = youtubeKeepUntil(readAt);
  return k !== "" && Date.parse(today) <= Date.parse(k) + 864e5 - 1;
}
