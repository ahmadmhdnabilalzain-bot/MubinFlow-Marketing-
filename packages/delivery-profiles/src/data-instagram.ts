// Instagram, organic: feed, carousel, Reels, Stories, covers.
import {
  CLASSES, INSTAGRAM as IG_LIMITS,
} from "../../../tools/lib/frame-rate.mjs";
import { F, organic } from "./build";
import {
  LOUD, LOUD_FACT, META_ZONE, NO_AUDIO, NO_BITRATE,
} from "./common";
import { np, own } from "./facts";
import type { DeliveryProfile } from "./types";

const IMG_FACTS = {
  ...F("ig-api", "formats", "pixels.min", "pixels.max", "ratio",
    "fileBytes", "image.srgb"),
  "pixels.deliver": own("Instagram keeps a photo up to 1080 px wide "
    + "(ig-photo); 1080 x 1350 is the 4:5 height, the product's choice"),
};
const IMG = {
  kind: "image" as const, formats: ["jpg"],
  pixels: { min: { w: 320, h: 1 }, max: { w: 1440, h: 1800 },
    deliver: { w: 1080, h: 1350 } },
  ratio: { min: 0.8, max: 1.91, label: "4:5 to 1.91:1" },
  fileBytes: { max: 8_000_000 }, image: { srgb: true },
  keep: [{ what: "Upload at 1080 px wide", how: "A photo up to 1080 px "
    + "wide is kept as it is; a wider one is sized down (ig-photo)." }],
};

const VID = {
  kind: "video" as const, formats: ["mp4", "mov"],
  container: ["mp4", "mov"], videoCodec: ["h264", "hevc"],
  frameRate: { ...IG_LIMITS.fps, deliver: CLASSES.film.deliver },
  bitRateKbps: { max: 25_000, deliver: 8000 },
  video: { progressive: true, chroma420: true, noEditLists: true,
    fastStart: true, closedGop: true },
  audio: { codec: ["aac"], sampleRateHz: { max: 48000, deliver: 48000 },
    channels: [1, 2], bitRateKbps: { deliver: 128 } },
  loudness: LOUD,
};
const VID_FACTS = {
  ...F("ig-api", "formats", "container", "videoCodec", "frameRate.min",
    "frameRate.max",
    "bitRateKbps.max", "video", "audio.codec", "audio.sampleRateHz.max",
    "audio.channels", "audio.bitRateKbps"),
  "frameRate.min": { status: "published" as const, src: IG_LIMITS.source },
  "frameRate.deliver": own("30 for a film; a cinematic film is 24"),
  "bitRateKbps.deliver": NO_BITRATE, "audio.sampleRateHz.deliver": NO_AUDIO,
  loudness: LOUD_FACT,
  safeZone: own("Meta publishes these margins for Reels ads (meta-reels); "
    + "none is published for organic, so the same are used"),
};
const SAFE = { safeZone: META_ZONE };
const IG = "instagram" as const;

export const INSTAGRAM: DeliveryProfile[] = [
  organic({ id: "instagram.feed-image", platform: IG, placement: "feed",
    use: "feed", ...IMG, facts: IMG_FACTS }),
  organic({ id: "instagram.carousel-item", platform: IG,
    placement: "carousel", use: "carousel", ...IMG,
    items: { min: 2, max: 20 },
    facts: { ...IMG_FACTS, ...F("ig-api", "items") },
    notes: ["Images, videos or a mix; a Reel cannot go in a carousel."] }),
  organic({ id: "instagram.reel", platform: IG, placement: "reel",
    use: "short-film", ...VID, ...SAFE,
    pixels: { min: { w: 720, h: 1 }, max: { w: 1920, h: 3413 },
      deliver: { w: 1080, h: 1920 } },
    ratio: { min: 9 / 16, max: 1.91, label: "9:16 to 1.91:1" },
    lengthSeconds: { min: IG_LIMITS.reel.minSeconds,
      max: IG_LIMITS.reel.maxSeconds },
    fileBytes: { max: IG_LIMITS.reel.maxBytes },
    keep: [KEEP_EXPORT_IG(), { what: "Upload at highest quality",
      how: "Profile, Menu, Media quality, Upload at highest quality "
        + "(ig-reel-help); slower to upload." }],
    cover: "JPEG up to 8 MB, 9:16; the app's cover is 420 x 654; the "
      + "grid shows the middle 1:1, so it must read as a square",
    facts: { ...VID_FACTS, ...F("ig-api", "lengthSeconds", "fileBytes",
      "cover"), "pixels.min": { status: "published", src: "ig-reel-help" },
      "pixels.max": { status: "published", src: "ig-api" },
      "pixels.deliver": own("1080 x 1920 is 9:16 the API advises "
        + "(ig-api); a delivered size is not published"),
      ratio: { status: "published", src: "ig-reel-help" } } }),
  organic({ id: "instagram.story-video", platform: IG, placement: "story",
    use: "story", ...VID, ...SAFE,
    pixels: { max: { w: 1920, h: 3413 }, deliver: { w: 1080, h: 1920 } },
    ratio: { min: 0.1, max: 10, label: "9:16 advised, 0.1:1 to 10:1" },
    lengthSeconds: { min: IG_LIMITS.story.minSeconds,
      max: IG_LIMITS.story.maxSeconds },
    fileBytes: { max: IG_LIMITS.story.maxBytes },
    facts: { ...VID_FACTS, ...F("ig-api", "lengthSeconds", "fileBytes",
      "pixels.max", "ratio"), "pixels.deliver": own("9:16 is advised "
      + "by the API (ig-api); a delivered size is not published") } }),
  organic({ id: "instagram.story-image", platform: IG,
    placement: "story", use: "story", kind: "image", formats: ["jpg"],
    pixels: { deliver: { w: 1080, h: 1920 } }, fileBytes: { max: 8_000_000 },
    image: { srgb: true }, ...SAFE,
    facts: { ...F("ig-api", "formats", "fileBytes", "image.srgb"),
      "pixels.deliver": own("9:16 is advised (ig-api)"),
      safeZone: VID_FACTS.safeZone } }),
  organic({ id: "instagram.reel-cover", platform: IG, placement: "reel",
    use: "cover", kind: "image", formats: ["jpg"],
    pixels: { deliver: { w: 1080, h: 1920 } }, fileBytes: { max: 8_000_000 },
    image: { srgb: true }, ratio: { min: 9 / 16, max: 9 / 16,
      label: "9:16 (others are cropped to the middle 9:16)" },
    facts: { ...F("ig-api", "formats", "fileBytes", "image.srgb", "ratio"),
      "pixels.deliver": own("9:16 is advised (ig-api)") } }),
  organic({ id: "instagram.profile-picture", platform: IG,
    placement: "profile", use: "profile", kind: "image",
    formats: ["jpg", "png"], pixels: { deliver: { w: 1080, h: 1080 } },
    facts: { formats: np("no page read gives the profile photo's file "
      + "types"), "pixels.deliver": np("no page read gives the "
      + "profile photo's size; 1080 x 1080 with the subject in the "
      + "middle 60 percent for the circular crop") } }),
];

function KEEP_EXPORT_IG() {
  return { what: "Export from Instagram's Edits app", how: "Instagram "
    + "prioritises playback up to 2K, HDR and 60 fps for a Reel sent "
    + "from Edits (ig-creators)." };
}
