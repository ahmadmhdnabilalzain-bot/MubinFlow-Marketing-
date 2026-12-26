// TikTok, Google, LinkedIn, Snapchat, X and Reddit ads.
import { F, paid, ratio } from "./build";
import { LOUD, LOUD_FACT, NO_AUDIO, NO_BITRATE } from "./common";
import { np, own, pub } from "./facts";
import type { DeliveryProfile } from "./types";

export const TIKTOK_ADS: DeliveryProfile[] = [
  paid({ id: "tiktok-ads.in-feed-video", platform: "tiktok-ads",
    placement: "in-feed", use: "ad", kind: "video",
    formats: ["mp4", "mov", "mpeg", "3gp", "avi"],
    pixels: { min: { w: 540, h: 960 }, deliver: { w: 1080, h: 1920 } },
    ratio: { min: 9 / 16, max: 16 / 9, label: "9:16, 1:1 or 16:9" },
    bitRateKbps: { min: 516, deliver: 8000 },
    lengthSeconds: { max: 600 }, fileBytes: { max: 500_000_000 },
    frameRate: { deliver: 30 }, loudness: LOUD,
    audio: { codec: ["aac"], channels: [2], bitRateKbps: { deliver: 128 },
      sampleRateHz: { deliver: 48000 } },
    notes: ["Vertical 9:16 from 540 x 960; horizontal 16:9 from "
      + "960 x 540; square from 640 x 640 (the larger floor is held "
      + "for each shape by the lead's preview, not by this check).",
    "A Spark Ad pulls the organic video and has no duration limit."],
    facts: { ...F("tt-ads", "formats", "pixels.min", "ratio",
      "bitRateKbps.min", "lengthSeconds", "fileBytes"),
      "pixels.deliver": np("the page gives minimums only; 1080 x 1920 "
        + "as the organic profile"), "bitRateKbps.deliver": NO_BITRATE,
      "frameRate.deliver": own("recorded rate kept"), audio: NO_AUDIO,
      loudness: LOUD_FACT } }),
  paid({ id: "tiktok-ads.profile-photo", platform: "tiktok-ads",
    placement: "profile", use: "profile", kind: "image",
    formats: ["jpg", "png"], pixels: { deliver: { w: 98, h: 98 } },
    fileBytes: { max: 50_000 },
    notes: ["Keep the key element in the middle 66 x 66 px."],
    facts: F("tt-ads", "formats", "pixels.deliver", "fileBytes") }),
];

const G = "google-ads" as const;
const GIMG = (id: string, placement: string, src: string, w: number,
  h: number, minW: number, minH: number, label: string) => paid({
  id, platform: G, placement, use: "ad", kind: "image",
  formats: ["jpg", "png"], pixels: { min: { w: minW, h: minH },
    deliver: { w, h } }, fileBytes: { max: 5_242_880 },
  ratio: ratio(w, h, w, h, label),
  facts: F(src, "formats", "pixels.min", "pixels.deliver", "ratio",
    "fileBytes") });

export const GOOGLE_ADS: DeliveryProfile[] = [
  GIMG("google-ads.pmax-landscape", "performance-max", "g-pmax",
    1200, 628, 600, 314, "1.91:1"),
  GIMG("google-ads.pmax-square", "performance-max", "g-pmax",
    1200, 1200, 300, 300, "1:1"),
  GIMG("google-ads.pmax-portrait", "performance-max", "g-pmax",
    960, 1200, 480, 600, "4:5"),
  GIMG("google-ads.pmax-logo-square", "performance-max", "g-pmax",
    1200, 1200, 128, 128, "1:1"),
  GIMG("google-ads.pmax-logo-wide", "performance-max", "g-pmax",
    1200, 300, 512, 128, "4:1"),
  GIMG("google-ads.demand-gen-landscape", "demand-gen", "g-dg",
    1200, 628, 600, 314, "1.91:1"),
  GIMG("google-ads.demand-gen-square", "demand-gen", "g-dg",
    1200, 1200, 300, 300, "1:1"),
  GIMG("google-ads.demand-gen-portrait", "demand-gen", "g-dg",
    960, 1200, 480, 600, "4:5"),
  GIMG("google-ads.demand-gen-logo", "demand-gen", "g-dg",
    1200, 1200, 144, 144, "1:1"),
  paid({ id: "google-ads.pmax-video", platform: G,
    placement: "performance-max", use: "ad", kind: "video",
    formats: ["mp4"], lengthSeconds: { min: 10 },
    notes: ["One each of horizontal 16:9, vertical 9:16 and square, "
      + "each 10 seconds or more. A delivered size is not published; "
      + "the YouTube profile applies."],
    facts: { ...F("g-pmax", "lengthSeconds"), formats: np("the "
      + "page names no types; YouTube takes MP4") } }),
  paid({ id: "google-ads.demand-gen-video", platform: G,
    placement: "demand-gen", use: "ad", kind: "video", formats: ["mp4"],
    lengthSeconds: { min: 10, max: 60 },
    notes: ["10 to 60 seconds is the recommended length; up to three "
      + "videos each of 16:9, 9:16 or 4:5, and 1:1."],
    facts: { lengthSeconds: pub("g-dg"), formats: np("not named") } }),
  paid({ id: "google-ads.youtube-bumper", platform: G,
    placement: "youtube-bumper", use: "ad", kind: "video",
    formats: ["mp4"], lengthSeconds: { max: 6 },
    notes: ["Pixels, codec and sound follow the YouTube profiles; "
      + "the ad formats page lists lengths only."],
    facts: { lengthSeconds: pub("g-yt-ads"), formats: np("not named") } }),
];

/** Pictures only: a Reddit film needs a thumbnail, which we do not
 * hold. */
export const REDDIT_ADS: DeliveryProfile[] = [
  paid({ id: "reddit-ads.image", platform: "reddit-ads",
    placement: "image-ad", use: "ad", kind: "image",
    formats: ["jpg", "png"], pixels: { deliver: { w: 1200, h: 628 } },
    fileBytes: { max: 20_000_000 },
    notes: ["1:1 or 16:9, from 1200 x 628 up. The page says 20 MB and "
      + "does not say which megabyte: the smaller is held."],
    facts: { ...F("reddit-ad-types", "formats", "fileBytes"),
      "pixels.deliver": pub("reddit-ad-types") } }),
];
