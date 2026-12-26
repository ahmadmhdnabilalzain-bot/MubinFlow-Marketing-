// Pinterest: ordinary Pins (we run no Pinterest ads). Read 2026-12-10
// from Pinterest help "Review Pin specs" (source "pin-specs").
import { F, organic } from "./build";
import { LOUD, LOUD_FACT } from "./common";
import { np, own } from "./facts";
import type { DeliveryProfile } from "./types";

/** The page's safe zone in px; it names no canvas, so 1080 x 1920 is
 * assumed for the vertical shapes. */
const ZONE = { unit: "px" as const, top: 270, bottom: 790, left: 65,
  right: 195 };
const ZONE_FACT = np("the page gives the margins in px and no canvas "
  + "size; confirm with the platform before relying on them");
const MB = 1024 * 1024;

export const PINTEREST: DeliveryProfile[] = [
  organic({ id: "pinterest.image-pin", platform: "pinterest",
    placement: "image-pin", use: "feed", kind: "image",
    formats: ["bmp", "jpg", "png", "tiff", "webp"],
    pixels: { deliver: { w: 1000, h: 1500 } },
    fileBytes: { max: 20 * MB }, safeZone: ZONE,
    notes: ["20 MB is the web limit; the apps take more (1 GB "
      + "recommended). 2:3 is the advised shape (ad page). Title "
      + "100 characters, text box 250, description 800.",
    "A white or black picture background gets an edge treatment."],
    facts: { ...F("pin-specs", "formats", "fileBytes"),
      "pixels.deliver": own("1000 x 1500 (2:3), the ad page's advice"),
      safeZone: ZONE_FACT } }),
  organic({ id: "pinterest.video-pin", platform: "pinterest",
    placement: "video-pin", use: "short-film", kind: "video",
    formats: ["mp4", "m4v", "mov"], videoCodec: ["h264", "hevc"],
    pixels: { deliver: { w: 1080, h: 1920 } },
    ratio: { min: 0.5, max: 1, label: "1:2 to 1:1; 9:16 advised" },
    lengthSeconds: { min: 4, max: 300 }, safeZone: ZONE,
    loudness: LOUD,
    notes: ["MOV is for the iOS and Android apps; the web takes MP4 "
      + "and M4V. The page names no file size limit for video Pins: "
      + "confirm with the platform. Options: 1:2, 2:3, 3:4, 4:5, 1:1, "
      + "9:16."],
    facts: { ...F("pin-specs", "formats", "videoCodec", "lengthSeconds",
      "ratio"), "pixels.deliver": own("1080 x 1920, the page's 9:16 "
      + "full-bleed advice"), safeZone: ZONE_FACT,
    loudness: LOUD_FACT } }),
];
