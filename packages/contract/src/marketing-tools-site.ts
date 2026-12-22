// The tool `site_look`: an agent sees a page of the client's own
// site as a person would. The input is an address and a view; the
// answer is data: pictures by reference and facts that were measured
// in the page. A fact that could not be measured says so.
import { z } from "zod";
import {
  MarketingClientId, MarketingFileRef, marketingData,
} from "./marketing-product-ids";
import {
  MARKETING_SITE_WIDTHS, MarketingSiteWidthSchema,
} from "./marketing-tools-check";
import { Timestamp } from "./primitives";
import { MARKETING_URL_CHARS } from "./marketing-bounds";

/** What one look may do, and how many one task may make. */
export const MARKETING_SITE_LIMITS = {
  /** Looks one task may make, failed ones counted: the home page,
   * every service page, about, contact and two guides, on a phone and
   * a desktop, in each language (LEDGER 4bl). */
  perTask: 120,
  /** Looks one task may make at a rival's own website, counted apart:
   * five leaders, two pages each, two views, and their profiles. */
  rivalsPerTask: 30,
  /** The longest one look may take, in seconds. */
  seconds: 45,
  /** The top of the page, and up to three screens further down. */
  maxPictures: 4,
  maxPictureBytes: 1_500_000,
  maxAddressChars: MARKETING_URL_CHARS,
  /** The agent name the site sees: plain, and no one's. */
  agent: "MubinFlow-SiteLook/1.0",
} as const;

/** The two views of a page. */
export const MarketingSiteView = z.enum(["desktop", "mobile"]);
export type MarketingSiteView = z.infer<typeof MarketingSiteView>;

/** `site_look`: an address and a view, and, if asked, the widths of
 * the eight (never-list item L8) to see the top of the page at. */
export const MarketingSiteLookInput = z.strictObject({
  // bound: url: the longest address the tool opens
  address: z.string().min(8).max(MARKETING_SITE_LIMITS.maxAddressChars),
  view: MarketingSiteView,
  widths: z.array(MarketingSiteWidthSchema).min(1)
    // bound: id: one entry for each width there is
    .max(MARKETING_SITE_WIDTHS.length).optional(),
});
export type MarketingSiteLookInput = z.infer<typeof MarketingSiteLookInput>;

/** A fact that was measured, or the reason it was not. */
function measured<T extends z.ZodType>(value: T) {
  return z.discriminatedUnion("measured", [
    z.strictObject({ measured: z.literal(true), value }),
    z.strictObject({ measured: z.literal(false),
      why: marketingData(200) }),
  ]);
}

const word = (n: number) => marketingData(n, 0);
const count = z.number().int().min(0);

const Heading = z.strictObject({ level: z.number().int().min(1).max(6),
  text: word(160) });
const Link = z.strictObject({ text: word(80), address: word(300),
  own: z.boolean() });
const Pic = z.strictObject({ address: word(300), alt: z.boolean(),
  shownWidth: count, naturalWidth: count, weightBytes: count.nullable() });
const Field = z.strictObject({ type: word(30), name: word(60),
  label: word(80), required: z.boolean() });
const Form = z.strictObject({ method: word(10), fields: z.array(Field)
  // bound: security: a list measured on a page from outside
  .max(40) });
const Colour = z.strictObject({ hex: z.string().regex(/^#[0-9a-f]{6}$/),
  share: z.number().min(0).max(1) });
const Exists = z.strictObject({ exists: z.boolean(),
  status: z.number().int().min(0).max(999) });

/** The facts of one page, each measured in it. */
export const MarketingSiteFacts = z.strictObject({
  page: measured(z.strictObject({ address: word(400),
    status: z.number().int().min(0).max(999), title: word(300),
    description: word(500), language: word(40),
    direction: z.enum(["ltr", "rtl"]) })),
  // bound: security: a list measured on a page from outside
  headings: measured(z.array(Heading).max(60)),
  words: measured(count),
  links: measured(z.strictObject({ total: count, own: count,
    // bound: security: a list measured on a page from outside
    listed: z.array(Link).max(40) })),
  pictures: measured(z.strictObject({ total: count, withoutAlt: count,
    // bound: security: a list measured on a page from outside
    listed: z.array(Pic).max(30) })),
  forms: measured(z.array(Form).max(10)),
  // bound: security: a list measured on a page from outside
  buttons: measured(z.array(word(80)).max(40)),
  structuredData: measured(z.strictObject({ blocks: count,
    // bound: security: a list measured on a page from outside
    types: z.array(word(60)).max(20) })),
  marks: measured(z.strictObject({ canonical: word(400).nullable(),
    // bound: security: a list measured on a page from outside
    robots: word(120).nullable(), hreflang: z.array(word(40)).max(20) })),
  sitemap: measured(Exists),
  robotsFile: measured(Exists),
  weight: measured(z.strictObject({ transferBytes: count,
    requests: count })),
  timing: measured(z.strictObject({ domContentLoadedMs: count,
    loadMs: count, firstPaintMs: count.nullable() })),
  // bound: security: a list measured on a page from outside
  consoleErrors: measured(z.array(word(200)).max(20)),
  fonts: measured(z.array(word(60)).max(12)),
  // bound: security: a list measured on a page from outside
  colours: measured(z.array(Colour).max(8)),
});
export type MarketingSiteFacts = z.infer<typeof MarketingSiteFacts>;

/** One picture of the page, by reference: the top, or a screen
 * further down, `fromTop` pixels below the top. */
export const MarketingSitePicture = z.strictObject({
  ref: MarketingFileRef, fromTop: count,
  part: z.enum(["top", "further"]) });

/** What the Site port answers: pictures by reference, and facts. */
export const MarketingSiteOutput = z.strictObject({
  view: MarketingSiteView,
  pictures: z.array(MarketingSitePicture).min(1)
    // bound: guard: pictures one look takes
    .max(MARKETING_SITE_LIMITS.maxPictures),
  pageHeightPx: count,
  /** Only when `widths` was asked: the top of the page at each. */
  widthPictures: z.array(z.strictObject({
    width: MarketingSiteWidthSchema, ref: MarketingFileRef,
    // bound: id: one entry for each width there is
    overflowX: z.boolean() })).max(MARKETING_SITE_WIDTHS.length)
    .optional(),
  facts: MarketingSiteFacts,
  /** Set when the host's outer proxy resolved the names, so the door
   * could judge the name but not the address it resolved to. */
  resolvedBy: z.literal("outer-proxy").optional(),
});
export type MarketingSiteOutput = z.infer<typeof MarketingSiteOutput>;

/** The record of one look, written when it is reserved: it counts
 * against the task's limit whatever comes of it. Key: task and number. */
export const MarketingSiteLook = z.strictObject({
  client: MarketingClientId,
  // bound: id
  task: z.string().min(1).max(120),
  n: z.number().int().min(1),
  // bound: url: the longest address the tool opens
  address: z.string().min(1).max(MARKETING_SITE_LIMITS.maxAddressChars),
  view: MarketingSiteView,
  /** Whose page: `client` (the own site or a link given at intake), or
   * the name of the rival, as the signed document gives it. */
  // bound: id
  whose: z.string().min(1).max(120),
  at: Timestamp,
});
export type MarketingSiteLook = z.infer<typeof MarketingSiteLook>;
