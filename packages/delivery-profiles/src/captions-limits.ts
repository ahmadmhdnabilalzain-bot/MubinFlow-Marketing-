// Caption limits, by language and by the shape of the placement.
// Read on 2026-12-10:
// - English: https://partnerhelp.netflixstudios.com/hc/en-us/articles/
//   217350977-English-USA-Timed-Text-Style-Guide (42 characters a
//   line, adult programmes up to 20 characters a second) and
//   https://partnerhelp.netflixstudios.com/hc/en-us/articles/
//   215758617-Timed-Text-Style-Guide-General-Requirements (two lines
//   at most, one event 5/6 of a second at least and 7 seconds at most).
// - Arabic: https://partnerhelp.netflixstudios.com/hc/en-us/articles/
//   215517947-Arabic-Timed-Text-Style-Guide (42 characters a line, two
//   lines, adult programmes up to 20 characters a second).
// These are Netflix's own style guides, a published subtitling
// standard; no social platform's page read states a caption line
// length or reading speed, so for those the "vertical" set is the
// product's own choice, narrower for a phone held upright.
import type { ProfilePlatform } from "./types";
import type { CaptionLanguage, CaptionLimits } from "./captions-types";

const NETFLIX = "https://partnerhelp.netflixstudios.com/hc/en-us/articles/";

const wide = (path: string): CaptionLimits => ({
  charsPerLine: 42, maxLines: 2, maxCharsPerSecond: 20,
  minSeconds: 5 / 6, maxSeconds: 7, gapSeconds: 0.08, pauseSeconds: 0.9,
  basis: { status: "published", src: `${NETFLIX}${path}`,
    on: "2026-12-10", note: "Netflix style guide for the language; a "
      + "subtitling standard, not the platform's own rule" } });

/** Landscape and wide placements: the published subtitling figures. */
export const LIMITS_WIDE: Record<CaptionLanguage, CaptionLimits> = {
  en: wide("217350977-English-USA-Timed-Text-Style-Guide"),
  ar: wide("215517947-Arabic-Timed-Text-Style-Guide"),
};

const tall = (w: CaptionLimits): CaptionLimits => ({ ...w,
  charsPerLine: 32, maxSeconds: 5, maxCharsPerSecond: 17,
  basis: { status: "product", src: w.basis.src, on: "2026-12-10",
    note: "the platform's page states no caption limit; 32 characters "
      + "a line keeps two lines inside an upright phone's safe width; "
      + "17 characters a second for phone-first social film, our own "
      + "choice (films.json caption-reading-speed)" } });

/** Upright phone placements: the product's narrower choice. */
export const LIMITS_TALL: Record<CaptionLanguage, CaptionLimits> = {
  en: tall(LIMITS_WIDE.en), ar: tall(LIMITS_WIDE.ar),
};

const TALL = new Set<ProfilePlatform>(["instagram", "tiktok", "snapchat",
  "tiktok-ads", "snapchat-ads", "pinterest", "pinterest-ads"]);

/** The limits for a platform and language. Platforms the profiles
 * list as upright-first get the narrow set; the rest the wide one. */
export function captionLimits(platform: ProfilePlatform,
  language: CaptionLanguage): CaptionLimits {
  return (TALL.has(platform) ? LIMITS_TALL : LIMITS_WIDE)[language];
}
