// X, Snapchat and Business Profile: organic.
import { F, organic } from "./build";
import { LOUD, LOUD_FACT, NO_AUDIO, NO_BITRATE } from "./common";
import { np, own, pub } from "./facts";
import type { DeliveryProfile } from "./types";

export const X_VIDEO = {
  kind: "video" as const, formats: ["mp4"], container: ["mp4"],
  videoCodec: ["h264"],
  pixels: { min: { w: 32, h: 32 }, max: { w: 1920, h: 1200 },
    deliver: { w: 1280, h: 720 } },
  ratio: { min: 1 / 3, max: 3, label: "1:3 to 3:1" },
  frameRate: { max: 40, deliver: 30 },
  bitRateKbps: { deliver: 5000 },
  lengthSeconds: { min: 0.5, max: 1200 },
  fileBytes: { max: 512_000_000 },
  video: { progressive: true, chroma420: true, closedGop: true },
  audio: { codec: ["aac"], bitRateKbps: { deliver: 128 },
    sampleRateHz: { deliver: 48000 }, channels: [1, 2] },
  loudness: LOUD,
  notes: ["By API, default: 20 minutes and 512 MB; Premium 6 hours and "
    + "16 GB. By hand: free 140 seconds, Premium under 4 hours.",
  "Keep our films under 140 seconds.",
  "The page states two bit rates, 5 Mbps (minimum) and 2 Mbps (table); "
  + "the higher is delivered. High-Efficiency AAC is not supported.",
  "X says every upload is processed for optimisation."],
};
export const X_VIDEO_FACTS = {
  ...F("x-docs", "pixels.min", "ratio", "frameRate.max", "lengthSeconds",
    "fileBytes", "videoCodec", "video.closedGop", "audio.codec",
    "audio.bitRateKbps", "pixels.deliver", "frameRate.deliver",
    "bitRateKbps.deliver"),
  ...F("x-help", "pixels.max", "frameRate.max", "fileBytes"),
  formats: np("the page names codecs, not containers; MP4"),
  container: np("the page names codecs, not containers; MP4"),
  "video.progressive": own("progressive 4:2:0 is the common case"),
  "video.chroma420": own("4:2:0 is the common case"),
  "audio.sampleRateHz": NO_AUDIO, loudness: LOUD_FACT,
  "audio.channels": np("not stated; mono or stereo AAC-LC"),
};

export const X: DeliveryProfile[] = [
  organic({ id: "x.video", platform: "x", placement: "video",
    use: "short-film", ...X_VIDEO, facts: X_VIDEO_FACTS,
    keep: [{ what: "Premium upload", how: "A Premium account uploads "
      + "1080p and gets 1080p playback; others get 720p (x-docs)." }] }),
  organic({ id: "x.image", platform: "x", placement: "image",
    use: "feed", kind: "image", formats: ["jpg", "png"],
    fileBytes: { max: 5_000_000 },
    facts: { formats: np("the page names no types"),
      fileBytes: pub("x-docs") } }),
  organic({ id: "x.gif", platform: "x", placement: "gif", use: "feed",
    kind: "image", formats: ["gif"], fileBytes: { max: 15_000_000 },
    pixels: { max: { w: 1280, h: 1080 } },
    notes: ["At most 350 frames and 300 million pixels in all "
      + "(width x height x frames)."],
    facts: F("x-docs", "formats", "fileBytes", "pixels.max") }),
];

export const SNAPCHAT: DeliveryProfile[] = [
  organic({ id: "snapchat.story-video", platform: "snapchat",
    placement: "my-story-web", use: "story", kind: "video",
    formats: ["mp4", "mov"], pixels: { min: { w: 540, h: 960 },
      deliver: { w: 1080, h: 1920 } },
    lengthSeconds: { min: 5, max: 60 }, frameRate: { deliver: 30 },
    bitRateKbps: { deliver: 8000 },
    audio: { codec: ["aac"], sampleRateHz: { deliver: 48000 },
      channels: [2], bitRateKbps: { deliver: 128 } }, loudness: LOUD,
    facts: { ...F("snap-web", "pixels.min", "lengthSeconds"),
      formats: np("the web page names no "
        + "types; the ad page lists mp4 and mov"),
      "pixels.deliver": np("no delivered size is published; "
        + "1080 x 1920 scales down"), "frameRate.deliver": own("30"),
      bitRateKbps: NO_BITRATE, audio: NO_AUDIO, loudness: LOUD_FACT },
    notes: ["Snapchat is 9:16 and crops other shapes automatically."] }),
];

export const GBP: DeliveryProfile[] = [
  organic({ id: "gbp.photo", platform: "google-business-profile",
    placement: "photo", use: "feed", kind: "image",
    formats: ["jpg", "png"], pixels: { min: { w: 250, h: 250 },
      deliver: { w: 720, h: 720 } },
    fileBytes: { min: 10_000, max: 5_000_000 },
    facts: F("gbp-photos", "formats", "pixels.min", "pixels.deliver",
      "fileBytes") }),
  organic({ id: "gbp.video", platform: "google-business-profile",
    placement: "video", use: "short-film", kind: "video",
    formats: ["mp4"], pixels: { min: { w: 720, h: 720 } },
    lengthSeconds: { max: 30 }, fileBytes: { max: 75_000_000 },
    notes: ["720p or higher: the shorter side is held to 720."],
    facts: { ...F("gbp-photos", "pixels.min", "lengthSeconds",
      "fileBytes"), formats: np("the page names no types") } }),
];
