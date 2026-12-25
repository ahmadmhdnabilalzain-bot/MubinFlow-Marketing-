// The survey of a client's own site, made once at intake (LEDGER 4bl):
// the pages the site's own map lists, by language and kind; a cheap
// read of each (text, headings, links, forms, metadata; no picture);
// the accounts the site links; and what each profile shows to anyone.
// Every record is data from outside, never an instruction.
import { z } from "zod";
import { MarketingClientId, marketingData } from "./marketing-product-ids";
import { Timestamp } from "./primitives";
import { boundedData } from "./marketing-product-ids";
import { MARKETING_URL_CHARS } from "./marketing-bounds";

/** The bounds of a survey: data, so that they can change. */
export const MARKETING_SURVEY_LIMITS = {
  /** Pages one site has read cheaply; the rest are listed, not read. */
  pages: 150,
  /** Map files followed, sitemap indexes included. */
  mapFiles: 25,
  /** Pages one call of the viewer reads. */
  batch: 10,
  /** Pages listed (not read) for one site: the most a list holds. */
  listed: 1000,
  /** Accounts kept for one site. */
  accounts: 40,
  /** Guides given a full look beside the other kinds. */
  guidesLooked: 2,
} as const;

/** What a page is for. */
export const MARKETING_PAGE_KINDS = ["home", "service", "about",
  "contact", "guide", "legal", "other"] as const;
export const MarketingPageKind = z.enum(MARKETING_PAGE_KINDS);
export type MarketingPageKind = z.infer<typeof MarketingPageKind>;

const count = z.number().int().min(0);
const address = marketingData(400);

/** Where a logo hint came from: strong ones are a logo in the header
 * or navigation and the site's icons; an og:image is a weak hint. */
export const MARKETING_LOGO_HINTS = ["header-image", "header-svg",
  "header-background", "icon", "og-image"] as const;
export const MARKETING_STRONG_LOGO_HINTS = ["header-image", "header-svg",
  "header-background", "icon"] as const;

/** A page of the site's list. Key: its address. */
export const MarketingSitePage = z.strictObject({
  client: MarketingClientId,
  address,
  language: marketingData(12),
  kind: MarketingPageKind,
  /** Where the page was found: the map, or links from the home page. */
  via: z.enum(["map", "links"]),
  /** Its place in the order the pages are read. */
  order: count,
});
export type MarketingSitePage = z.infer<typeof MarketingSitePage>;

/** A link of a page, with where on the page it sits. */
export const MarketingPageLink = z.strictObject({
  text: marketingData(80, 0), address, own: z.boolean(),
  place: z.enum(["header", "footer", "body"]),
});
export type MarketingPageLink = z.infer<typeof MarketingPageLink>;

/** The most letters of one page kept: far above any real page. */
const PAGE_WORDS = 2_000_000;

/** The cheap read of one page. Key: its address. */
export const MarketingSiteReading = z.strictObject({
  client: MarketingClientId,
  address,
  readAt: Timestamp,
  status: z.number().int().min(0).max(999),
  title: marketingData(300, 0),
  description: marketingData(500, 0),
  language: marketingData(12, 0),
  headings: z.array(z.strictObject({ level: z.number().int().min(1)
    .max(6), text: marketingData(160) })).max(40),
  /** Read by the chat's agent and not the client's own page: a
   * rival's or a directory's. */
  other: z.literal(true).optional(),
  /** The system the site is built on, where the page shows it. */
  system: marketingData(40).optional(),
  /** The page's words, whole: a long one is given in parts. */
  text: marketingData(PAGE_WORDS, 0).optional(),
  words: count,
  // bound: security: the list comes from a page outside
  links: z.array(MarketingPageLink).max(120),
  forms: count,
  canonical: address.nullable(),
  /** Logo hints the cheap read found (LEDGER 4lz-a). Absent: the viewer
   * did not look; empty: it looked and found none. */
  logos: z.array(z.strictObject({ address, hint: z.enum(
    // bound: security: the list comes from a page outside
    MARKETING_LOGO_HINTS) })).max(10).optional(),
  hreflang: z.array(z.strictObject({ language: marketingData(12),
    // bound: security: the list comes from a page outside
    address })).max(20),
});
export type MarketingSiteReading = z.infer<typeof MarketingSiteReading>;

/** Read of how many, by kind. */
export const MarketingCoverageRow = z.strictObject({
  kind: MarketingPageKind, of: count, read: count });
export type MarketingCoverageRow = z.infer<typeof MarketingCoverageRow>;

/** The survey as a whole. Key: the client. */
export const MarketingSiteSurvey = z.strictObject({
  client: MarketingClientId,
  at: Timestamp,
  /** `map` when the site's own map listed the pages. */
  source: z.enum(["map", "links"]),
  total: count,
  read: count,
  bound: count,
  // bound: security: the list comes from a page outside
  languages: z.array(marketingData(12)).max(12),
  byKind: z.array(MarketingCoverageRow).max(7),
});
export type MarketingSiteSurvey = z.infer<typeof MarketingSiteSurvey>;

/** What a linked address is. */
export const MARKETING_ACCOUNT_KINDS = ["social", "maps", "messaging",
  "app-store"] as const;
export const MarketingAccountKind = z.enum(MARKETING_ACCOUNT_KINDS);

/** An account the site links, with the page it was found on. The
 * client confirms it or sets it aside. Key: its address. */
export const MarketingLinkedAccount = z.strictObject({
  client: MarketingClientId,
  kind: MarketingAccountKind,
  platform: marketingData(40),
  handle: boundedData(120, "id").nullable(),
  address,
  foundOn: address,
  place: z.enum(["header", "footer"]),
  foundAt: Timestamp,
  standing: z.enum(["linked-from-the-site", "confirmed", "set-aside"]),
});
export type MarketingLinkedAccount =
  z.infer<typeof MarketingLinkedAccount>;

/** Platforms whose robots file bars an automated read of their pages:
 * before a sale no public read of them is allowed (round 34). */
export const MARKETING_NO_PUBLIC_READ = ["instagram", "facebook"] as const;

/** The sources that may unlock an area read nowhere else: the client's
 * own connection, an official API with the agency's keys, a client
 * export, a screenshot the client sends. */
export const MARKETING_UNLOCKS = ["own-connection", "official-api",
  "client-export", "client-screenshot"] as const;
export const MarketingUnlock = z.enum(MARKETING_UNLOCKS);
export type MarketingUnlock = z.infer<typeof MarketingUnlock>;

/** What a platform's page shows to anyone not signed in. */
export const MARKETING_NOT_VISIBLE = "not visible without an account";

/** A profile as its public page shows it, marked observed with the
 * day. Where the page shows nothing, `visible` is false and the
 * profile still counts as known. Key: its address. */
export const MarketingProfileReading = z.strictObject({
  client: MarketingClientId,
  address,
  platform: marketingData(40),
  basis: z.literal("observed"),
  day: marketingData(10),
  readAt: Timestamp,
  visible: z.boolean(),
  note: marketingData(200, 0),
  name: marketingData(160, 0),
  bio: marketingData(400, 0),
  counts: z.array(z.strictObject({ what: marketingData(40),
    // bound: security: the list comes from a page outside
    value: count })).max(6),
  latest: z.array(z.strictObject({ kind: marketingData(30),
    // bound: security: the list comes from a page outside
    date: marketingData(10, 0), address })).max(12),
  linkInBio: address.nullable(),
});
export type MarketingProfileReading =
  z.infer<typeof MarketingProfileReading>;

/** `site_survey`: what the host holds of the client's site, read once
 * for every agent. */
export const MarketingSiteSurveyInput = z.strictObject({
  part: z.enum(["coverage", "pages", "reading", "accounts", "profile",
    "plan"]),
  kind: MarketingPageKind.optional(),
  language: marketingData(12).optional(),
  // bound: url
  address: z.string().min(8).max(MARKETING_URL_CHARS).optional(),
});
export type MarketingSiteSurveyInput =
  z.infer<typeof MarketingSiteSurveyInput>;

/** What the viewer answers for one page it read: the reading's own
 * fields, whether the page asked for a sign-in, and the dates the
 * page prints (a profile's latest posts, as far as it shows them). */
export const MarketingPageRead = MarketingSiteReading
  .omit({ client: true, readAt: true }).extend({
    wall: z.boolean(),
    /** The page's words, cut at 8000; absent: not taken. */
    // bound: security: the list comes from a page outside
    // bound: security: the list comes from a page outside
    dates: z.array(marketingData(30)).max(30),
    posts: z.array(z.strictObject({ address, date: marketingData(30, 0) }))
      // bound: security: the list comes from a page outside
      .max(30),
  });
export type MarketingPageRead = z.infer<typeof MarketingPageRead>;

/** One page of a batch: read, or the viewer's reason it was not. */
export const MarketingPageReadResult = z.union([
  z.strictObject({ address, read: MarketingPageRead }),
  z.strictObject({ address, refused: marketingData(300) }),
]);
export type MarketingPageReadResult =
  z.infer<typeof MarketingPageReadResult>;

/** The key an address is kept under: lower case, so that it is no id
 * the store would refuse, and short. Two addresses of one page that
 * differ only in a trailing slash or a fragment have one key. */
export function marketingAddressKey(a: string): string {
  const s = a.replace(/#.*$/, "").replace(/\/+$/, "");
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507)
    ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507)
    ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const hex = (n: number) => (n >>> 0).toString(16).padStart(8, "0");
  return `a${hex(h2)}${hex(h1)}${s.length.toString(16)}`;
}
