// Threads: organic posts. Read 2026-12-10 from developers.facebook.com
// /documentation/threads/posts, "Media specifications" and "Limitations"
// (source "threads-posts").
import { F, organic } from "./build";
import { LOUD, LOUD_FACT } from "./common";
import { np, own, pub } from "./facts";
import type { DeliveryProfile } from "./types";

const IMG = {
  kind: "image" as const, formats: ["jpg", "png"],
  pixels: { min: { w: 320, h: 1 }, deliver: { w: 1080, h: 1350 } },
  ratio: { min: 0.1, max: 10, label: "up to 10:1" },
  fileBytes: { max: 8 * 1024 * 1024 }, image: { srgb: true },
  notes: ["Wider than 320 px is kept; narrower is scaled up. Over "
    + "4096 x 4096 is scaled down, and 2:1 or wider to about 16.8 "
    + "megapixels. 8 MB is held as 8 x 1024 x 1024 bytes; the page "
    + "does not say which."],
};
const IMG_FACTS = {
  ...F("threads-posts", "formats", "pixels.min", "ratio", "fileBytes",
    "image.srgb"),
  "pixels.deliver": own("1080 x 1350 (4:5): the page names no size to "
    + "deliver"),
};

export const THREADS: DeliveryProfile[] = [
  organic({ id: "threads.image", platform: "threads", placement: "post",
    use: "feed", ...IMG, facts: IMG_FACTS }),
  organic({ id: "threads.carousel-item", platform: "threads",
    placement: "carousel", use: "carousel", ...IMG,
    items: { min: 2, max: 20 },
    notes: [...IMG.notes, "A carousel takes 2 to 20 pictures, films or "
      + "a mix, and counts as one post against the 250 posts in 24 "
      + "hours."],
    facts: { ...IMG_FACTS, ...F("threads-posts", "items") } }),
  organic({ id: "threads.video", platform: "threads",
    placement: "post", use: "short-film", kind: "video",
    formats: ["mp4", "mov"], container: ["mp4", "mov"],
    videoCodec: ["hevc", "h264"],
    pixels: { max: { w: 1920, h: 19200 }, deliver: { w: 1080, h: 1920 } },
    ratio: { min: 0.1, max: 10, label: "0.01:1 to 10:1; 9:16 advised" },
    frameRate: { min: 23, max: 60, deliver: 30 },
    bitRateKbps: { max: 100_000, deliver: 8000 },
    lengthSeconds: { max: 300 }, fileBytes: { max: 1024 ** 3 },
    video: { progressive: true, chroma420: true, noEditLists: true,
      fastStart: true, closedGop: true },
    audio: { codec: ["aac"], channels: [1, 2],
      sampleRateHz: { max: 48000, deliver: 48000 },
      bitRateKbps: { deliver: 128 } },
    loudness: LOUD,
    notes: ["The page limits width (1920 columns) and gives a ratio "
      + "between 0.01:1 and 10:1; the height cap of 19,200 px is "
      + "that ratio at full width, and the ratio floor is held at "
      + "0.1:1 as the picture rule.", "VBR; 100 Mbps at most."],
    facts: { ...F("threads-posts", "formats", "container", "videoCodec",
      "pixels.max", "frameRate.min", "frameRate.max", "bitRateKbps.max",
      "lengthSeconds", "fileBytes", "video.progressive",
      "video.chroma420", "video.noEditLists", "video.fastStart",
      "video.closedGop", "audio.codec", "audio.channels",
      "audio.sampleRateHz.max", "audio.bitRateKbps.deliver"),
    ratio: pub("threads-posts"),
    "pixels.deliver": own("1080 x 1920: the page advises 9:16"),
    "frameRate.deliver": own("recorded rate kept; 30 if none"),
    "bitRateKbps.deliver": np("the page gives a ceiling only; 8 Mbps "
      + "is the product's stand-in"),
    "audio.sampleRateHz.deliver": own("48 kHz, the page's ceiling"),
    loudness: LOUD_FACT } }),
];
