// Meta ads: Instagram and Facebook placements.
import { F, paid } from "./build";
import { LOUD, LOUD_FACT, META_ZONE, NO_BITRATE } from "./common";
import { own, pub } from "./facts";
import type { DeliveryProfile } from "./types";

const M = "meta-ads" as const;
const VIDEO = {
  kind: "video" as const, formats: ["mp4", "mov"],
  container: ["mp4", "mov"], videoCodec: ["h264"],
  video: { progressive: true, chroma420: true, noEditLists: true },
  audio: { codec: ["aac"], channels: [2], bitRateKbps: { min: 128 },
    sampleRateHz: { deliver: 48000 } },
  bitRateKbps: { deliver: 8000 }, loudness: LOUD,
  fileBytes: { max: 4_000_000_000 },
};
const VFACTS = {
  ...F("meta-reels", "videoCodec", "video.progressive", "audio.codec",
    "audio.channels", "audio.bitRateKbps.min"),
  "video.chroma420": own("4:2:0 is the common case; the page says "
    + "square pixels"), "video.noEditLists": pub("meta-ig-feed-vid"),
  "audio.sampleRateHz": own("48 kHz, as the organic pages"),
  "bitRateKbps": NO_BITRATE, loudness: LOUD_FACT,
};
const FILM_CAP = "films are made at 1080p or 720p only, so the "
  + "page's larger size is not used";
const KEEP = [{ what: "Build a native cut per placement", how: "Ads "
  + "Manager crops or pads one asset for other placements; supply "
  + "each shape so none is adjusted (meta-aspect)." }];
const IMG = (id: string, placement: string, src: string,
  w: number, h: number, minW: number, extra: object = {}) => paid({
  id, platform: M, placement, use: "ad", kind: "image",
  formats: ["jpg", "png"], pixels: { min: { w: minW, h: 1 },
    deliver: { w, h } }, fileBytes: { max: 30_000_000 }, keep: KEEP,
  facts: F(src, "formats", "pixels.min", "pixels.deliver",
    "fileBytes", "ratio"), ...extra });

export const META_ADS: DeliveryProfile[] = [
  IMG("meta-ads.instagram-feed-image", "instagram-feed",
    "meta-ig-feed-img", 1440, 1800, 500,
    { ratio: { min: 0.8, max: 1.91, tolerance: 0.01,
      label: "4:5 to 1.91:1" } }),
  IMG("meta-ads.facebook-feed-image", "facebook-feed",
    "meta-fb-feed-img", 1440, 1800, 600,
    { ratio: { min: 0.8, max: 0.8, tolerance: 0.03, label: "4:5" } }),
  paid({ id: "meta-ads.instagram-feed-video", platform: M,
    placement: "instagram-feed", use: "ad", ...VIDEO, keep: KEEP,
    pixels: { min: { w: 250, h: 1 }, deliver: { w: 1080, h: 1920 } },
    lengthSeconds: { min: 1, max: 3600 }, safeZone: META_ZONE,
    notes: ["9:16 video in Feed uses the same safe zone as Reels."],
    facts: { ...VFACTS, ...F("meta-ig-feed-vid", "formats", "container",
      "pixels.min", "pixels.deliver", "lengthSeconds", "fileBytes"),
      safeZone: pub("meta-safe") } }),
  paid({ id: "meta-ads.facebook-feed-video", platform: M,
    placement: "facebook-feed", use: "ad", ...VIDEO, keep: KEEP,
    pixels: { min: { w: 120, h: 120 }, deliver: { w: 1080, h: 1350 } },
    lengthSeconds: { min: 1, max: 14460 },
    notes: ["The carousel page says 240 minutes; plan under that."],
    facts: { ...VFACTS, ...F("meta-fb-feed-vid", "formats",
      "container", "pixels.min", "lengthSeconds", "fileBytes"),
      "pixels.deliver": own(FILM_CAP) } }),
  paid({ id: "meta-ads.instagram-reel", platform: M,
    placement: "instagram-reels", use: "ad", ...VIDEO, keep: KEEP,
    pixels: { min: { w: 250, h: 1 }, deliver: { w: 1080, h: 1920 } },
    lengthSeconds: { max: 900 }, safeZone: META_ZONE,
    notes: ["Minimum width is 500 px for ads of 30 seconds or longer; "
      + "keep the bottom 40 percent free of text when the ad carries "
      + "a disclaimer (meta-safe)."],
    facts: { ...VFACTS, ...F("meta-reels", "formats", "container",
      "pixels.min", "lengthSeconds", "fileBytes", "safeZone"),
      "pixels.deliver": own(FILM_CAP) } }),
  paid({ id: "meta-ads.instagram-story-video", platform: M,
    placement: "instagram-stories", use: "story", ...VIDEO, keep: KEEP,
    pixels: { min: { w: 600, h: 1067 }, deliver: { w: 1080, h: 1920 } },
    lengthSeconds: { max: 3600 }, safeZone: META_ZONE,
    facts: { ...VFACTS, ...F("meta-stories", "formats", "container",
      "pixels.min",
      "pixels.deliver", "lengthSeconds", "fileBytes"),
      safeZone: pub("meta-safe") } }),
  paid({ id: "meta-ads.instagram-story-image", platform: M,
    placement: "instagram-stories", use: "story", kind: "image",
    formats: ["jpg", "png"], pixels: { min: { w: 600, h: 1067 },
      deliver: { w: 1080, h: 1920 } }, fileBytes: { max: 30_000_000 },
    safeZone: META_ZONE, keep: KEEP,
    notes: ["A photo shows for 5 seconds by default."],
    facts: { ...F("meta-stories", "formats", "pixels.min",
      "pixels.deliver", "fileBytes"), safeZone: pub("meta-safe") } }),
];

const CARD = (id: string, w: number, h: number, minW: number,
  minH: number, label: string, items: number, tol: number) => paid({
  id, platform: M, placement: "carousel", use: "carousel", kind: "image",
  formats: ["jpg", "png"], pixels: { min: { w: minW, h: minH },
    deliver: { w, h } }, fileBytes: { max: 30_000_000 },
  ratio: { min: w / h, max: w / h, tolerance: tol, label },
  items: { min: 2, max: items }, keep: KEEP,
  facts: F("meta-carousel", "formats", "pixels.min", "pixels.deliver",
    "fileBytes", "ratio", "items") });

export const META_CARDS: DeliveryProfile[] = [
  CARD("meta-ads.carousel-card-square", 1080, 1080, 500, 500,
    "1:1", 10, 0.03),
  CARD("meta-ads.carousel-card-portrait", 1080, 1350, 600, 750,
    "4:5 (catalogue ads only)", 10, 0.03),
  CARD("meta-ads.carousel-card-vertical", 1080, 1920, 500, 888,
    "9:16", 10, 0.03),
];
