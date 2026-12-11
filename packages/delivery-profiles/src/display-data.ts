// Google display: uploaded image ads. Read 2026-12-10 from
// support.google.com/google-ads/answer/1722096 (source "g-display").
import { FX } from "./market-facts";
import { xrow, type ExtraProfile } from "./market-core";

/** The size table of the page: width, height, the page's name. */
const SIZES: readonly [number, number, string][] = [
  [200, 200, "small-square"], [240, 400, "vertical-rectangle"],
  [250, 250, "square"], [250, 360, "triple-widescreen"],
  [300, 250, "inline-rectangle"], [336, 280, "large-rectangle"],
  [580, 400, "netboard"], [120, 600, "skyscraper"],
  [160, 600, "wide-skyscraper"], [300, 600, "half-page"],
  [300, 1050, "portrait"], [468, 60, "banner"],
  [728, 90, "leaderboard"], [930, 180, "top-banner"],
  [970, 90, "large-leaderboard"], [970, 250, "billboard"],
  [980, 120, "panorama"], [300, 50, "mobile-banner"],
  [320, 50, "mobile-banner-wide"], [320, 100, "large-mobile-banner"],
];

/** The file size is written "150KB": held as 150 x 1024 so a file the
 * platform takes is not refused; the page does not say which. */
const MAX_BYTES = 150 * 1024;

const one = ([w, h, name]: readonly [number, number, string]) => xrow({
  id: `display.google-${w}x${h}`, platform: "google-display",
  placement: `uploaded-image-${name}`, kind: "image", use: "ad",
  paid: true, formats: ["gif", "jpg", "png"],
  pixels: { min: { w, h }, max: { w, h }, deliver: { w, h } },
  fileBytes: { max: MAX_BYTES },
  notes: ["An animated GIF runs 30 seconds or less (it may loop, but "
    + "must stop after 30 seconds) and is slower than 5 frames a "
    + "second; the checker does not measure a GIF's animation.",
  "The page says 150KB and not whether that is 1000 or 1024 "
    + "bytes; 1024 is held. Some sizes serve in certain regions "
    + "only: confirm with the platform."],
  facts: FX("g-display", "formats", "pixels.min", "pixels.max",
    "pixels.deliver", "fileBytes"),
});

/** One row for each size the page lists. */
export const DISPLAY_PROFILES: ExtraProfile[] = SIZES.map(one);
