// Facebook and TikTok, organic.
import { F, organic } from "./build";
import { LOUD, LOUD_FACT, META_ZONE, NO_AUDIO, NO_BITRATE } from "./common";
import { np, own, pub } from "./facts";
import type { DeliveryProfile } from "./types";

const FB = "facebook" as const;
const TT = "tiktok" as const;
const FBV = {
  kind: "video" as const, formats: ["mp4", "mov"],
  container: ["mp4", "mov"], videoCodec: ["h264", "hevc"],
  pixels: { min: { w: 540, h: 960 }, max: { w: 4000, h: 7112 },
    deliver: { w: 1080, h: 1920 } },
  ratio: { min: 9 / 16, max: 16 / 9, label: "9:16 to 16:9" },
  frameRate: { min: 24, max: 60, deliver: 30 },
  bitRateKbps: { deliver: 8000 },
  video: { progressive: true, chroma420: true, noEditLists: true,
    closedGop: true, gopSeconds: { min: 2, max: 5, deliver: 2 } },
  audio: { codec: ["aac"], channels: [2], required: true,
    sampleRateHz: { oneOf: [44100, 48000], deliver: 48000 },
    bitRateKbps: { min: 128, deliver: 128 } },
  loudness: LOUD, safeZone: META_ZONE,
};
const FBV_FACTS = {
  ...F("fb-reels-api", "pixels.min", "pixels.deliver", "ratio",
    "frameRate.min", "frameRate.max", "video.closedGop",
    "video.gopSeconds", "video.progressive", "audio.codec",
    "audio.channels", "audio.sampleRateHz.oneOf", "audio.bitRateKbps.min"),
  ...F("fb-export", "formats", "container", "videoCodec",
    "pixels.max", "frameRate.deliver", "video.noEditLists"),
  "video.chroma420": pub("fb-reels-api"),
  "audio.required": own("every Reels page asks for stereo sound"),
  "audio.bitRateKbps.deliver": NO_AUDIO, "bitRateKbps": NO_BITRATE,
  "audio.sampleRateHz.deliver": pub("fb-reels-api"),
  loudness: LOUD_FACT,
  safeZone: own("Meta publishes these margins for ads (meta-safe); none "
    + "is published for organic Reels, so the same are used"),
};
const FBNOTE = ["All videos on Facebook are shared as Reels, of any "
  + "length or shape (fb-photos); there is no separate long film.",
  "The export page says 44.1 kHz stereo and 30 fps or lower; the Reels "
  + "page says 48 kHz and 24 to 60 fps. Both rates are accepted here.",
  "The export page says 'divisible by 16 px' beside a 4000 px width; "
  + "1080 x 1920, which its Reels page recommends, is not, so no "
  + "divisibility rule is applied."];

export const FACEBOOK: DeliveryProfile[] = [
  organic({ id: "facebook.reel", platform: FB, placement: "reel",
    use: "short-film", ...FBV, lengthSeconds: { min: 3, max: 90 },
    notes: FBNOTE, cover: "A custom cover can be sent with a Reel "
      + "(fb-reels-api); its size is not published",
    keep: [{ what: "Settings for an edited video", how: "H.264 with "
      + "AAC in MP4 or MOV, 30 fps or lower, 44.1 kHz stereo, no edit "
      + "lists (fb-export)." }],
    facts: { ...FBV_FACTS, ...F("fb-reels-api", "lengthSeconds"),
      cover: pub("fb-reels-api") } }),
  organic({ id: "facebook.reel-story", platform: FB, placement: "story",
    use: "story", ...FBV, lengthSeconds: { min: 3, max: 60 },
    notes: ["A Reel published as a Story on a Page may not exceed "
      + "60 seconds."],
    facts: { ...FBV_FACTS, ...F("fb-reels-api", "lengthSeconds") } }),
  organic({ id: "facebook.photo", platform: FB, placement: "feed",
    use: "feed", kind: "image", formats: ["jpg", "png"],
    fileBytes: { max: 15_000_000 }, pixels: { deliver:
      { w: 1080, h: 1350 } }, image: { srgb: true },
    keep: [{ what: "Send JPEG for photos", how: "A PNG over 1 MB can "
      + "look pixelated; upload the original, not an edited copy "
      + "(fb-photos)." }],
    facts: { formats: pub("fb-photos"), fileBytes: pub("fb-photos"),
      "pixels.deliver": np("no delivered size is published; the "
        + "Instagram size, 1080 wide at 4:5, is used"),
      "image.srgb": own("sRGB is the colour every platform page read "
        + "names") } }),
  organic({ id: "facebook.page-profile-picture", platform: FB,
    placement: "profile", use: "profile", kind: "image",
    formats: ["jpg", "png"], pixels: { deliver: { w: 320, h: 320 } },
    ratio: { min: 1, max: 1, label: "1:1, shown as a circle" },
    notes: ["Shows at 176 x 176 on computers, 196 x 196 on phones."],
    facts: { ...F("fb-profile", "pixels.deliver", "ratio"),
      formats: own("the page names JPG and PNG; PNG for a logo") } }),
  organic({ id: "facebook.page-cover", platform: FB, placement: "cover",
    use: "cover", kind: "image", formats: ["jpg", "png"],
    pixels: { min: { w: 400, h: 150 }, deliver: { w: 851, h: 315 } },
    fileBytes: { max: 100_000 }, image: { srgb: true },
    notes: ["Shows 16:9 on computers and 2.4:1 on phones; the picture "
      + "overlaps the cover by about 40 px on phones. 100 KB is the "
      + "size that loads fastest, not a limit."],
    facts: { ...F("fb-profile", "pixels.min", "pixels.deliver",
      "image.srgb"), formats: own("a logo or text is better as PNG "
      + "(fb-profile); a photo as JPG"),
      fileBytes: own("fb-profile gives 100 KB as the fastest to load; "
        + "it is advice, not a limit") } }),
];

const TTV = {
  kind: "video" as const, formats: ["mp4", "mov", "webm"],
  container: ["mp4", "mov", "webm"],
  videoCodec: ["h264", "hevc", "vp8", "vp9"],
  pixels: { min: { w: 360, h: 360 }, max: { w: 4096, h: 4096 },
    deliver: { w: 1080, h: 1920 } },
  frameRate: { min: 23, max: 60, deliver: 30 },
  bitRateKbps: { deliver: 8000 },
  video: { progressive: true, chroma420: true },
  audio: { codec: ["aac"], channels: [2], sampleRateHz: { deliver: 48000 },
    bitRateKbps: { deliver: 128 } },
  lengthSeconds: { max: 600 }, fileBytes: { max: 4_000_000_000 },
  loudness: LOUD,
};

export const TIKTOK: DeliveryProfile[] = [
  organic({ id: "tiktok.short-film", platform: TT, placement: "video",
    use: "short-film", ...TTV,
    notes: ["Every creator can post 3 minutes; some 5 or 10; the API "
      + "takes up to 10 minutes and the user may trim it in the app."],
    keep: [{ what: "Upload HD", how: "The option to upload in up to "
      + "1080p HD, in select countries (tt-hd, a 2021 page)." },
    { what: "Large files by chunks", how: "A video over 64 MB is sent in "
      + "chunks of 5 to 64 MB, the last up to 128 MB (tt-api)." }],
    cover: "The cover is a frame of the video; no size is published "
      + "on a page read",
    facts: { ...F("tt-api", "formats", "container", "videoCodec",
      "pixels.min", "pixels.max", "frameRate.min", "frameRate.max",
      "lengthSeconds", "fileBytes"),
      "pixels.deliver": np("1080p is the most the HD option names "
        + "(tt-hd); 1080 x 1920 is the vertical shape"),
      "frameRate.deliver": own("recorded rate kept"),
      bitRateKbps: NO_BITRATE, "video.progressive": np("not stated; "
        + "progressive, 4:2:0 H.264 is what the API recommends"),
      "video.chroma420": np("not stated"),
      audio: NO_AUDIO, loudness: LOUD_FACT, cover: np("not published") } }),
  organic({ id: "tiktok.photo", platform: TT, placement: "photo",
    use: "feed", kind: "image", formats: ["webp", "jpg"],
    pixels: { max: { w: 1920, h: 1920 }, deliver: { w: 1080, h: 1920 } },
    fileBytes: { max: 20_000_000 },
    notes: ["The page says 1080p at most; the longer edge is taken as "
      + "1920."],
    facts: { ...F("tt-api", "formats", "fileBytes"),
      "pixels.max": pub("tt-api"),
      "pixels.deliver": np("1080p at most (tt-api)") } }),
];
