// Marketplace and search-ad assets: Amazon, Microsoft Advertising,
// Apple. Read 2026-12-10; sources named in market-core.ts. noon has
// no row: its page was not read (see EXTRA_NOT_FOUND).
import { FX, np, own } from "./market-facts";
import { xrow, type ExtraProfile } from "./market-core";

const AMAZON = (id: string, placement: string, main: boolean) => xrow({
  id, platform: "amazon", placement, kind: "image", use: "feed",
  paid: false, formats: ["jpg", "png"],
  longestSide: { min: 500, max: 10_000, deliver: 2000 },
  ...(main ? { whiteEdge: true } : {}),
  notes: [main
    ? "The product fills 85 percent of the picture, whole and once; "
      + "the checker does not measure that."
    : "Secondary pictures follow the size rule only.",
  "1,000 pixels or more on the longer side turns zoom on.",
  "Seller Central's file-type page was not read: confirm with the "
    + "platform."],
  facts: { ...FX("amazon-img", "longestSide.min", "longestSide.max",
    ...(main ? ["whiteEdge"] : [])),
  "longestSide.deliver": own("2,000 px: past the 1,000 px zoom "
    + "threshold the page names"),
  formats: np("the part of the page read names no file types; JPEG "
    + "and PNG are the common pair: confirm with the platform") },
});

const MS = (sub: string, w: number, h: number, label: string,
  ratioOf: [number, number] | null) => xrow({
  id: `microsoft-ads.image-${sub}`, platform: "microsoft-ads",
  placement: `image-${sub}`, kind: "image", use: "ad", paid: true,
  formats: ["gif", "jpg", "png"],
  pixels: { min: { w, h }, max: { w: 2592, h: 2048 } },
  ...(ratioOf ? { ratio: { min: ratioOf[0] / ratioOf[1],
    max: ratioOf[0] / ratioOf[1], tolerance: 0.01, label } } : {}),
  fileBytes: { max: 76_800 },
  notes: ["The API takes the picture as base64 text of at most "
    + "102,400 characters; that is 76,800 bytes of file. PNG is "
    + "converted to JPEG on upload; animation is not supported.",
  "Size pages for multimedia and audience ads were not read: "
    + "confirm with the platform."],
  facts: { ...FX("ms-image", "formats", "pixels.min", "pixels.max",
    ...(ratioOf ? ["ratio"] : [])),
  fileBytes: own("derived: 102,400 base64 characters x 3 / 4 bytes") },
});

const APPLE_SHOT = (id: string, placement: string,
  sizes: [number, number][]) => xrow({
  id, platform: "apple-ads", placement, kind: "image", use: "ad",
  paid: true, formats: ["jpg", "png"],
  acceptedSizes: sizes.map(([w, h]) => ({ w, h })),
  notes: ["No alpha channel or transparency; the checker does not "
    + "read the alpha channel.",
  "App Store Connect's page was read, not Apple Ads' own: confirm "
    + "with the platform which assets an ad takes."],
  facts: FX("apple-shots", "formats", "acceptedSizes"),
});

const APPLE_PREVIEW = xrow({
  id: "apple-ads.app-preview-iphone", platform: "apple-ads",
  placement: "app-preview-iphone", kind: "video", use: "ad",
  paid: true, formats: ["mp4", "mov", "m4v"],
  acceptedSizes: [{ w: 886, h: 1920 }, { w: 1920, h: 886 }],
  lengthSeconds: { min: 15, max: 30 }, fileBytes: { max: 500_000_000 },
  frameRate: { max: 30 }, bitRateKbps: { deliver: 11_000 },
  videoCodec: ["h264"], video: { progressive: true },
  audio: { codec: ["aac"], channels: [2], bitRateKbps: { deliver: 256 },
    sampleRateHz: { oneOf: [44100, 48000] } },
  notes: ["Up to three previews for each device size and language. "
    + "Poster frame default is 5 seconds. For 6.9 and 6.1 inch "
    + "iPhones; other sizes are on the page. App Store Connect's "
    + "page was read, not Apple Ads' own: confirm with the platform."],
  facts: { ...FX("apple-preview", "formats", "acceptedSizes",
    "lengthSeconds", "fileBytes", "frameRate", "videoCodec",
    "video.progressive", "audio"),
  "bitRateKbps.deliver": own("the page's H.264 target is 10 to 12 "
    + "Mbps; the middle is delivered") },
});

export const MARKET_PROFILES: ExtraProfile[] = [
  AMAZON("amazon.main-image", "main-image", true),
  AMAZON("amazon.secondary-image", "secondary-image", false),
  MS("generic", 40, 20, "any", null),
  MS("16x9", 640, 360, "16:9", [16, 9]),
  MS("15x10", 300, 200, "3:2", [3, 2]),
  MS("4x3", 100, 75, "4:3", [4, 3]),
  MS("1x1", 128, 128, "1:1", [1, 1]),
  MS("191x100", 703, 368, "1.91:1", [191, 100]),
  MS("4x1", 512, 128, "4:1", [4, 1]),
  APPLE_SHOT("apple-ads.screenshot-iphone-6-1", "screenshot-iphone-6.1",
    [[1179, 2556], [2556, 1179], [1206, 2622], [2622, 1206]]),
  APPLE_SHOT("apple-ads.screenshot-iphone-6-9", "screenshot-iphone-6.9",
    [[1260, 2736], [2736, 1260], [1290, 2796], [2796, 1290],
      [1320, 2868], [2868, 1320]]),
  APPLE_SHOT("apple-ads.screenshot-ipad-13", "screenshot-ipad-13",
    [[2064, 2752], [2752, 2064], [2048, 2732], [2732, 2048]]),
  APPLE_PREVIEW,
];
