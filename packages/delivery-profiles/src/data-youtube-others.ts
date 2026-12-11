// YouTube, LinkedIn, X, Snapchat, Business Profile: organic.
import { F, organic, ratio } from "./build";
import { LOUD, LOUD_FACT, NO_AUDIO } from "./common";
import { np, own, pub } from "./facts";
import type { DeliveryProfile } from "./types";

const YT_VID = {
  kind: "video" as const, formats: ["mp4"], container: ["mp4"],
  videoCodec: ["h264"],
  video: { progressive: true, chroma420: true, bt709: true,
    noEditLists: true, fastStart: true, closedGop: true },
  audio: { codec: ["aac", "opus"], sampleRateHz: { deliver: 48000 },
    channels: [1, 2], bitRateKbps: { deliver: 384 } },
  loudness: LOUD,
};
const YT_FACTS = {
  ...F("yt-encode", "formats", "container", "videoCodec", "video",
    "audio.codec", "audio.sampleRateHz", "audio.channels",
    "audio.bitRateKbps", "bitRateKbps.deliver"),
  "frameRate.deliver": own("the recorded rate is kept (yt-encode); "
    + "30 when the piece has none"),
  loudness: LOUD_FACT,
};
const YT_KEEP = [{ what: "Upload the master at its own size", how:
  "YouTube converts an upload to the highest resolution it plays back "
  + "(yt-upload); it may add super resolution to low-resolution "
  + "uploads and a stable volume on playback, both switchable per "
  + "channel (yt-enhance)." }];
const YT = "youtube" as const;

export const YOUTUBE: DeliveryProfile[] = [
  organic({ id: "youtube.long-film", platform: YT, placement: "video",
    use: "long-film", ...YT_VID, keep: YT_KEEP,
    pixels: { max: { w: 7680, h: 4320 }, deliver: { w: 1920, h: 1080 } },
    frameRate: { deliver: 30 }, bitRateKbps: { deliver: 8000 },
    lengthSeconds: { max: 43200 }, fileBytes: { max: 256_000_000_000 },
    notes: ["Default accounts upload up to 15 minutes; verified "
      + "accounts up to 12 hours or 256 GB, whichever is less.",
    "Keep the recorded frame rate; 8 Mbps at 1080p30, 12 at 1080p60, "
    + "35 to 45 at 2160p30 (yt-encode). Any shape is shown without "
    + "cropping; do not add black bars (yt-upload)."],
    facts: { ...YT_FACTS, ...F("yt-res", "pixels.max"),
      "pixels.deliver": own("1920 x 1080 is the 1080p row of yt-res; "
        + "3840 x 2160 only when the client's brief asks for 4K "
        + "in writing"),
      lengthSeconds: pub("yt-long"), fileBytes: pub("yt-long") } }),
  organic({ id: "youtube.short", platform: YT, placement: "short",
    use: "short-film", ...YT_VID, keep: YT_KEEP,
    pixels: { max: { w: 1080, h: 1920 }, deliver: { w: 1080, h: 1920 } },
    frameRate: { deliver: 30 }, bitRateKbps: { deliver: 8000 },
    lengthSeconds: { max: 180 },
    facts: { ...YT_FACTS, ...F("yt-shorts", "lengthSeconds",
      "pixels.max"), "pixels.deliver": own("1080p is the most a Short "
      + "takes (yt-shorts); 1080 x 1920 is its vertical shape") } }),
  organic({ id: "youtube.thumbnail", platform: YT, placement: "thumbnail",
    use: "cover", kind: "image", formats: ["jpg", "png"],
    pixels: { min: { w: 640, h: 1 }, deliver: { w: 1920, h: 1080 } },
    ratio: ratio(16, 9, 16, 9, "16:9"), fileBytes: { max: 50_000_000 },
    facts: F("yt-thumb", "formats", "pixels.min", "pixels.deliver",
      "ratio", "fileBytes") }),
  organic({ id: "youtube.short-thumbnail", platform: YT,
    placement: "short-thumbnail", use: "cover", kind: "image",
    formats: ["jpg", "png"], pixels: { min: { w: 1, h: 640 },
      deliver: { w: 1080, h: 1920 } }, ratio: ratio(9, 16, 9, 16, "9:16"),
    fileBytes: { max: 50_000_000 },
    facts: F("yt-thumb", "formats", "pixels.min", "pixels.deliver",
      "ratio", "fileBytes") }),
  organic({ id: "youtube.channel-banner", platform: YT,
    placement: "banner", use: "cover", kind: "image",
    formats: ["jpg", "gif", "bmp", "png"],
    pixels: { min: { w: 2048, h: 1152 }, deliver: { w: 2560, h: 1440 } },
    ratio: ratio(16, 9, 16, 9, "16:9"), fileBytes: { max: 6_000_000 },
    notes: ["The safe area for text and logos is 1235 x 338 px, in "
      + "the middle; no shadows, borders or frames."],
    facts: F("yt-brand", "formats", "pixels.min", "pixels.deliver",
      "ratio", "fileBytes") }),
  organic({ id: "youtube.profile-picture", platform: YT,
    placement: "profile", use: "profile", kind: "image",
    formats: ["jpg", "gif", "bmp", "png"], fileBytes: { max: 15_000_000 },
    pixels: { deliver: { w: 800, h: 800 } },
    facts: { ...F("yt-brand", "formats", "fileBytes"),
      "pixels.deliver": np("the page says only that it renders at "
        + "98 x 98 px; 800 x 800 square, cropped to a circle") } }),
];

const LI = "linkedin" as const;
export const LINKEDIN: DeliveryProfile[] = [
  organic({ id: "linkedin.video", platform: LI, placement: "video",
    use: "short-film", kind: "video", formats: ["mp4"],
    container: ["mp4"], videoCodec: ["h264"],
    pixels: { min: { w: 256, h: 144 }, max: { w: 4096, h: 2304 },
      deliver: { w: 1920, h: 1080 } },
    ratio: { min: 1 / 2.4, max: 2.4, label: "1:2.4 to 2.4:1" },
    frameRate: { min: 10, max: 60, deliver: 30 },
    bitRateKbps: { min: 192, max: 30000, deliver: 8000 },
    lengthSeconds: { min: 3, max: 900 },
    fileBytes: { min: 75_000, max: 5_000_000_000 },
    video: { progressive: true, chroma420: true },
    audio: { codec: ["aac"], sampleRateHz: { deliver: 48000 },
      bitRateKbps: { deliver: 128 } },
    notes: ["From the mobile app the shortest video is 2 seconds.",
      "Keep text off all four edges (no figure is published)."],
    facts: { ...F("li-video", "pixels.min", "pixels.max", "ratio",
      "frameRate.min", "frameRate.max", "bitRateKbps.min",
      "bitRateKbps.max", "lengthSeconds", "fileBytes"),
      formats: pub("li-video"), container: pub("li-video"),
      videoCodec: np("the Pages page lists H264/AVC among file types"),
      "pixels.deliver": own("1080p landscape; vertical fits the ratio"),
      "frameRate.deliver": own("recorded rate kept"),
      "bitRateKbps.deliver": np("inside the published 192 kbps to "
        + "30 Mbps; the YouTube 1080p30 figure"), "video": np("not "
        + "stated for LinkedIn"), audio: NO_AUDIO } }),
  organic({ id: "linkedin.link-image", platform: LI, placement: "post",
    use: "feed", kind: "image", formats: ["jpg", "png"],
    pixels: { min: { w: 201, h: 1 }, deliver: { w: 1200, h: 627 } },
    ratio: ratio(1.91, 1, 1.91, 1, "1.91:1"),
    notes: ["Page-post link image: under 200 px wide it shows as a "
      + "small thumbnail; other ratios show in full with padding."],
    facts: { ...F("li-page-img", "pixels.min", "pixels.deliver"),
      ratio: pub("li-page-img"), formats: np("not stated") } }),
  organic({ id: "linkedin.document", platform: LI, placement: "document",
    use: "document", kind: "document", formats: ["pdf"],
    fileBytes: { max: 100_000_000 }, pages: { max: 300 },
    notes: ["Flatten layered PDFs; make every page the same size; use "
      + "secure links (li-doc). Page size is not published."],
    facts: F("li-doc", "formats", "fileBytes", "pages") }),
  organic({ id: "linkedin.page-logo", platform: LI, placement: "logo",
    use: "profile", kind: "image", formats: ["jpg", "png"],
    pixels: { min: { w: 268, h: 268 }, deliver: { w: 400, h: 400 } },
    fileBytes: { max: 3_000_000 },
    facts: F("li-page-img", "formats", "pixels.min", "pixels.deliver",
      "fileBytes") }),
  organic({ id: "linkedin.page-cover", platform: LI, placement: "cover",
    use: "cover", kind: "image", formats: ["jpg", "png"],
    pixels: { min: { w: 1512, h: 256 }, deliver: { w: 1512, h: 256 } },
    fileBytes: { max: 3_000_000 },
    facts: F("li-page-img", "formats", "pixels.min", "pixels.deliver",
      "fileBytes") }),
];
