// The output ceiling of each connector, per kind of output (LEDGER 4i):
// the size a platform states it shows, kept as data and read by code.
// A figure is here only where the platform's own page states it; where
// no page does, the entry says "unstated" and names the page checked.
// Nothing is filled in from a guess: the right-size step keeps the
// asked size for an unstated ceiling and says so. The figures come
// from skills/platform-specs (delivery-ceilings.md and the organic
// ceilings file); Instagram and X were read again on 2026-12-21.
import { z } from "zod";
import { MARKETING_RUNAWAY_CHARS, IsoDate }
  from "./primitives";

export const MARKETING_OUTPUT_KINDS = [
  "image", "video", "story", "reel", "cover",
] as const;
export const MarketingOutputKind = z.enum(MARKETING_OUTPUT_KINDS);
export type MarketingOutputKind = z.infer<typeof MarketingOutputKind>;

const px = z.number().int().min(1);

/** A figure the platform's own page states. `delivered`: what a viewer
 * gets; `recommended`: the size the platform asks for. A video's width
 * and height are the box of the stated resolution: a vertical piece is
 * held to it turned the same way. */
export const MarketingStatedCeiling = z.strictObject({
  width: px.optional(), height: px.optional(),
  fps: z.number().positive().max(240).optional(),
  bitrate: z.number().int().min(1).optional(),
  basis: z.enum(["delivered", "recommended"]),
  says: z.string().min(1).max(MARKETING_RUNAWAY_CHARS),
  source: z.httpUrl(), read: IsoDate,
}).refine((c) => [c.width, c.height, c.fps, c.bitrate]
  .some((v) => v !== undefined), "a stated ceiling states a figure");
export type MarketingStatedCeiling =
  z.infer<typeof MarketingStatedCeiling>;

/** No page states a ceiling for this output; the page checked. */
export const MarketingUnstatedCeiling = z.strictObject({
  ceiling: z.literal("unstated"), page: z.httpUrl(), read: IsoDate,
});
export type MarketingUnstatedCeiling =
  z.infer<typeof MarketingUnstatedCeiling>;

export const MarketingOutputCeiling = z.union([
  MarketingStatedCeiling, MarketingUnstatedCeiling]);
export type MarketingOutputCeiling = z.infer<typeof MarketingOutputCeiling>;

/** Whether a ceiling is a stated one. */
export const marketingCeilingStated = (c: MarketingOutputCeiling):
  c is MarketingStatedCeiling => !("ceiling" in c);

const D = "2026-12-14";
const D21 = "2026-12-21";
const un = (page: string, read = D): MarketingUnstatedCeiling =>
  ({ ceiling: "unstated", page, read });
const all = (c: MarketingOutputCeiling) => ({ image: c, video: c,
  story: c, reel: c, cover: c });

const IG = "https://help.instagram.com/1038071743007909";
const IG_CREATORS = "https://creators.instagram.com/blog/"
  + "best-camera-settings-instagram-reels";
const FB_VIDEO = "https://facebook.com/help/1041366099316573";
const FB_PHOTO = "https://facebook.com/help/121317464722113";
const FB_COVER = "https://www.facebook.com/help/125379114252045";
const TT = "https://developers.tiktok.com/doc/"
  + "content-posting-api-media-transfer-guide";
const TT_HD = "https://newsroom.tiktok.com/en-us/new-editing-tools";
const YT = "https://support.google.com/youtube/answer/";
const LI_PHOTO = "https://www.linkedin.com/help/lms/answer/a527229";
const LI_VIDEO = "https://linkedin.com/help/linkedin/answer/a7174587";
const X_API = "https://docs.x.com/x-api/media/quickstart/best-practices";
const X_PHOTO = "https://help.x.com/en/using-x/posting-gifs-and-pictures";
const SNAP = "https://help.snapchat.com/hc/en-us/articles/7012310003348";
const GBP = "https://support.google.com/business/answer/6103862";
const THREADS = "https://developers.facebook.com/docs/threads/posts/";
const PIN = "https://help.pinterest.com/en/article/review-pin-specs";

/** Each connector's ceilings by kind of output. */
export const MARKETING_OUTPUT_CEILINGS = {
  instagram: {
    image: { width: 1080, basis: "delivered", read: D21,
      says: "A photo wider than 1,080 pixels is sized down to 1,080 "
        + "wide.", source: "https://help.instagram.com/1631821640426723" },
    video: un(IG_CREATORS), story: un(IG_CREATORS), reel: un(IG_CREATORS),
    cover: { width: 420, height: 654, basis: "recommended", read: D,
      says: "Reel cover size recommended in the app: 420 x 654.",
      source: IG },
  },
  facebook: {
    image: un(FB_PHOTO), video: un(FB_VIDEO), story: un(FB_VIDEO),
    reel: un(FB_VIDEO),
    cover: { width: 851, height: 315, basis: "recommended", read: D,
      says: "A Page cover loads fastest at 851 x 315.",
      source: FB_COVER },
  },
  tiktok: {
    image: un(TT), story: un(TT), reel: un(TT), cover: un(TT),
    video: { width: 1920, height: 1080, basis: "delivered", read: D,
      says: "Up to 1080p HD where the Upload HD option is on; the page "
        + "says select countries.", source: TT_HD },
  },
  youtube: {
    image: un(YT + "6375112"), video: un(YT + "6375112"),
    story: un(YT + "6375112"),
    reel: { width: 1920, height: 1080, basis: "delivered", read: D,
      says: "Shorts upload at 1080p at most.", source: YT + "10059070" },
    cover: { width: 3840, height: 2160, basis: "recommended", read: D,
      says: "Thumbnails: 3840 x 2160 recommended (2160 x 3840 for a "
        + "Short).", source: YT + "72431" },
  },
  linkedin: {
    image: { width: 1080, basis: "recommended", read: D,
      says: "Photo posts: 1,080 pixels wide recommended.",
      source: LI_PHOTO },
    video: un(LI_VIDEO), story: un(LI_VIDEO), reel: un(LI_VIDEO),
    cover: un("https://www.linkedin.com/help/linkedin/answer/a563309"),
  },
  x: {
    image: un(X_PHOTO), story: un(X_API), reel: un(X_API), cover: un(X_API),
    video: { width: 1280, height: 720, bitrate: 2048, basis: "delivered",
      read: D21, says: "Unsubscribed accounts upload 720p and get 720p "
        + "playback (1080p for subscribed ones; the lower figure is "
        + "used, the account tier being unknown); the 1280 x 720 row "
        + "gives 2048 kbps.", source: X_API },
  },
  snapchat: all(un(SNAP)),
  "google-business-profile": {
    image: { width: 720, height: 720, basis: "recommended", read: D,
      says: "Photos: 720 x 720 recommended; 250 x 250 minimum.",
      source: GBP },
    video: un(GBP), story: un(GBP), reel: un(GBP),
    cover: { width: 720, height: 720, basis: "recommended", read: D,
      says: "Photos, a cover photo included: 720 x 720 recommended.",
      source: GBP },
  },
  threads: all(un(THREADS)),
  pinterest: {
    image: { width: 1000, height: 1500, basis: "recommended", read: D,
      says: "Image Pins: 2:3, 1000 x 1500 recommended.", source: PIN },
    video: { width: 1080, height: 1920, basis: "recommended", read: D,
      says: "Video Pins: full bleed 9:16 at 1080 x 1920.", source: PIN },
    story: un(PIN), reel: un(PIN), cover: un(PIN),
  },
} as const satisfies Record<string, Record<MarketingOutputKind,
  MarketingOutputCeiling>>;

/** The connectors that have a record. */
export type MarketingCeilingConnector =
  keyof typeof MARKETING_OUTPUT_CEILINGS;

/** The ceiling of one kind of output on one connector, or undefined
 * where the connector has no record (which is read as unstated). */
export function marketingCeilingOf(platform: string,
  kind: MarketingOutputKind): MarketingOutputCeiling | undefined {
  const row = (MARKETING_OUTPUT_CEILINGS as Record<string,
    Partial<Record<MarketingOutputKind, MarketingOutputCeiling>>>)[platform];
  return row?.[kind];
}
