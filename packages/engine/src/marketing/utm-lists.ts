// The controlled lists of the naming convention and the UTM
// convention (skills/measurement/naming-conventions.md and
// utm-convention.md, verified 2026-12-06). The lists are data: a new
// value is added to the client's measurement plan first, then here.
// Channel groups follow Google Analytics' default channel group rules
// as the convention records them: `paid-social` and `paid-video` start
// with "paid", `cpc` is paid search.

/** The markets of a campaign name. */
export const MARKETING_UTM_MARKETS = ["uae", "dxb", "auh", "aln",
  "shj"] as const;
/** The objectives of a campaign name. */
export const MARKETING_UTM_OBJECTIVES = ["awr", "trf", "eng", "lgn",
  "sal", "app", "ret"] as const;
/** The channels of a campaign name. */
export const MARKETING_UTM_CHANNELS = ["meta", "goog", "tt", "li", "yt",
  "snap", "x", "wa", "seo"] as const;
/** The placements of an ad set name. */
export const MARKETING_UTM_PLACEMENTS = ["auto", "feed", "reels",
  "stories", "search", "pmax"] as const;
/** The languages of an ad set or a creative. */
export const MARKETING_UTM_LANGUAGES = ["en", "ar", "ur", "hi",
  "bi"] as const;
/** The formats of an ad name. */
export const MARKETING_UTM_FORMATS = ["img", "vid", "car", "rsa",
  "story"] as const;
/** The calls to action of an ad name. */
export const MARKETING_UTM_CTAS = ["book", "shop", "learn", "call",
  "wa"] as const;

/** What a channel sends as source and medium, paid and unpaid. A
 * channel with no row is never tagged. */
export const MARKETING_UTM_ROUTES: Record<string, {
  source: string; paid: string; organic: string | null;
}> = {
  meta: { source: "facebook", paid: "paid-social", organic: "social" },
  tt: { source: "tiktok", paid: "paid-video", organic: "social" },
  li: { source: "linkedin", paid: "paid-social", organic: "social" },
  yt: { source: "youtube", paid: "paid-video", organic: "social" },
  snap: { source: "snapchat", paid: "paid-social", organic: "social" },
  x: { source: "x", paid: "paid-social", organic: "social" },
  rd: { source: "reddit", paid: "paid-social", organic: "social" },
  goog: { source: "google", paid: "cpc", organic: null },
  wa: { source: "whatsapp", paid: "whatsapp", organic: "whatsapp" },
};
