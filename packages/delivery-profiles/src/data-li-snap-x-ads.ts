// LinkedIn, Snapchat and X ads.
import { F, paid, ratio } from "./build";
import { LOUD, LOUD_FACT, NO_AUDIO } from "./common";
import { np, own, pub } from "./facts";
import { X_VIDEO, X_VIDEO_FACTS } from "./data-x-snap-gbp";
import type { DeliveryProfile } from "./types";

const L = "linkedin-ads" as const;
const LIMG = (id: string, w: number, h: number, min: [number, number],
  max: [number, number], label: string) => paid({
  id, platform: L, placement: "single-image", use: "ad", kind: "image",
  formats: ["jpg", "png", "gif"],
  pixels: { min: { w: min[0], h: min[1] }, max: { w: max[0], h: max[1] },
    deliver: { w, h } }, fileBytes: { max: 5_000_000 },
  ratio: ratio(w, h, w, h, label),
  notes: ["An animated GIF has at most 250 frames. Under 401 px wide "
    + "shows as a thumbnail."],
  facts: F("li-ad-img", "formats", "pixels.min", "pixels.max",
    "pixels.deliver", "ratio", "fileBytes") });

const LVID = (id: string, w: number, h: number, min: [number, number],
  max: [number, number], label: string) => paid({
  id, platform: L, placement: "video", use: "ad", kind: "video",
  formats: ["mp4"], container: ["mp4"], videoCodec: ["h264", "vp8"],
  pixels: { min: { w: min[0], h: min[1] }, max: { w: max[0], h: max[1] },
    deliver: { w, h } }, ratio: ratio(w, h, w, h, label),
  frameRate: { max: 29.97, deliver: 29.97 },
  lengthSeconds: { min: 3, max: 1800 },
  fileBytes: { min: 75_000, max: 500_000_000 },
  audio: { codec: ["aac"], bitRateKbps: { deliver: 128 },
    sampleRateHz: { deliver: 48000 } }, loudness: LOUD,
  notes: ["Frame rate is stated as under 30; 29.97 is the highest "
    + "standard rate below it. In-stream video is up to 90 seconds; "
    + "15 to 30 seconds qualifies for every placement. Captions in "
    + "SRT; a thumbnail JPG or PNG up to 2 MB."],
  facts: { ...F("li-ad-vid", "formats", "videoCodec", "pixels.min",
    "pixels.max", "pixels.deliver", "ratio", "frameRate.max",
    "lengthSeconds", "fileBytes", "audio.codec"),
    container: pub("li-ad-vid"),
    "frameRate.deliver": own("29.97 is the highest under the published "
      + "ceiling of 30; a cinematic film keeps 24"),
    "audio.bitRateKbps": NO_AUDIO, "audio.sampleRateHz": NO_AUDIO,
    loudness: LOUD_FACT } });

export const LINKEDIN_ADS: DeliveryProfile[] = [
  LIMG("linkedin-ads.single-image-landscape", 1200, 628, [640, 360],
    [7680, 4320], "1.91:1"),
  LIMG("linkedin-ads.single-image-square", 1200, 1200, [360, 360],
    [4320, 4320], "1:1"),
  LIMG("linkedin-ads.single-image-portrait", 720, 900, [360, 640],
    [2430, 4320], "4:5"),
  LVID("linkedin-ads.video-landscape", 1920, 1080, [640, 360],
    [1920, 1080], "16:9"),
  LVID("linkedin-ads.video-square", 1080, 1080, [360, 360],
    [1920, 1920], "1:1"),
  LVID("linkedin-ads.video-portrait", 720, 900, [360, 450],
    [1080, 1350], "4:5"),
  LVID("linkedin-ads.video-vertical", 720, 1280, [360, 640],
    [1080, 1920], "9:16"),
  paid({ id: "linkedin-ads.carousel-card", platform: L,
    placement: "carousel", use: "carousel", kind: "image",
    formats: ["jpg", "png"], pixels: { max: { w: 4320, h: 4320 },
      deliver: { w: 1080, h: 1080 } }, fileBytes: { max: 10_000_000 },
    items: { min: 2, max: 10 }, ratio: ratio(1, 1, 1, 1, "1:1"),
    notes: ["Cards are scaled to 312 x 312 on the page."],
    facts: F("li-ad-car", "formats", "pixels.max", "pixels.deliver",
      "fileBytes", "items", "ratio") }),
  paid({ id: "linkedin-ads.document", platform: L,
    placement: "document", use: "document", kind: "document",
    formats: ["pdf"], fileBytes: { max: 100_000_000 },
    pages: { max: 300 }, notes: ["Flatten layers; one page size; "
      + "links work only after a download."],
    facts: F("li-ad-doc", "formats", "fileBytes", "pages") }),
];

const S = "snapchat-ads" as const;
const SNAPV = {
  ratio: ratio(9, 16, 9, 16, "9:16"), pixels: { deliver:
    { w: 720, h: 1280 } },
};
const SNAP_FACTS = { ...F("snap-ads", "ratio"),
  "pixels.deliver": pub("snap-ads") };

export const SNAPCHAT_ADS: DeliveryProfile[] = [
  paid({ id: "snapchat-ads.single-video", platform: S,
    placement: "single-image-or-video", use: "ad", kind: "video",
    formats: ["mp4", "mov"], ...SNAPV, lengthSeconds: { min: 3, max: 180 },
    audio: { codec: ["aac"], channels: [2], sampleRateHz:
      { deliver: 48000 }, bitRateKbps: { deliver: 128 } },
    frameRate: { deliver: 30 }, bitRateKbps: { deliver: 3500 },
    loudness: LOUD,
    notes: ["720 x 1280 is the listed requirement; 1080 x 1920 is "
      + "accepted and scaled. Under 10 seconds is advised."],
    facts: { ...SNAP_FACTS, ...F("snap-ads", "formats",
      "lengthSeconds"), "frameRate.deliver": own("30"),
      bitRateKbps: np("not published; 8 Mbps at 1080 x 1920 scaled "
        + "by pixel count to 720 x 1280"), audio: NO_AUDIO,
      loudness: LOUD_FACT } }),
  paid({ id: "snapchat-ads.single-image", platform: S,
    placement: "single-image-or-video", use: "ad", kind: "image",
    formats: ["jpg", "png"], ...SNAPV,
    facts: { ...SNAP_FACTS, ...F("snap-ads", "formats") } }),
  paid({ id: "snapchat-ads.chat-background", platform: S,
    placement: "sponsored-snap", use: "ad", kind: "image",
    formats: ["jpg", "png"], pixels: { deliver: { w: 1080, h: 1920 } },
    facts: { formats: np("the page names the size only"),
      "pixels.deliver": pub("snap-ads") } }),
];

export const X_ADS: DeliveryProfile[] = [
  paid({ id: "x-ads.video", platform: "x-ads", placement: "video",
    use: "ad", ...X_VIDEO, facts: X_VIDEO_FACTS,
    notes: [...X_VIDEO.notes, "Upload with the amplify_video "
      + "category; the post caps are the same (x-docs). Ad card image "
      + "sizes were not found."] }),
];
