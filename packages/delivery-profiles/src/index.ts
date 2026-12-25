// Delivery profiles: what each platform placement takes, as data,
// and a checker that refuses a file off its profile.
import { FACEBOOK, TIKTOK } from "./data-facebook-tiktok";
import { INSTAGRAM } from "./data-instagram";
import { META_ADS, META_CARDS } from "./data-meta-ads";
import { GOOGLE_ADS, REDDIT_ADS, TIKTOK_ADS } from "./data-other-ads";
import {
  LINKEDIN_ADS, SNAPCHAT_ADS, X_ADS,
} from "./data-li-snap-x-ads";
import { PINTEREST } from "./data-pinterest";
import { THREADS } from "./data-threads";
import { GBP, SNAPCHAT, X } from "./data-x-snap-gbp";
import { LINKEDIN, YOUTUBE } from "./data-youtube-others";
import type { DeliveryProfile } from "./types";

export * from "./types";
export { SOURCES } from "./sources";
export { NOT_FOUND } from "./not-found";
export {
  checkFile, checkMeasured, factFor, readOn, staleness,
  type CheckOptions, type CheckResult, type Staleness,
} from "./check";
export { measureFile, type Measured } from "./measure";
export {
  ratioValue, shapeFor, shapesOf, UNSTATED_WIDTH,
  type RatioText, type Shape,
} from "./ratio";

/** Every profile, one for each platform and placement. */
export const PROFILES: readonly DeliveryProfile[] = [
  ...INSTAGRAM, ...FACEBOOK, ...TIKTOK, ...YOUTUBE, ...LINKEDIN, ...X,
  ...SNAPCHAT, ...GBP, ...META_ADS, ...META_CARDS, ...TIKTOK_ADS,
  ...GOOGLE_ADS, ...LINKEDIN_ADS, ...SNAPCHAT_ADS, ...X_ADS,
  ...REDDIT_ADS,
  ...THREADS, ...PINTEREST,
];

/** A profile by its id, if there is one. */
export const getProfile = (id: string): DeliveryProfile | undefined =>
  PROFILES.find((p) => p.id === id);

/** The profiles of a platform, and of one placement if named. */
export const profilesFor = (platform: string, placement?: string) =>
  PROFILES.filter((p) => p.platform === platform
    && (placement === undefined || p.placement === placement));

export { COPY_LIMITS } from "./copy-data";
export { COPY_SOURCES } from "./copy-sources";
export * from "./copy-types";
export {
  copyCounts, copyLength, hasArabic, hashtagsIn, mentionsIn,
  offsetAtCount, X_LINK_WEIGHT, type Counts, type Span,
} from "./copy-count";
export {
  ARABIC_MARGIN, checkCopy, checkCopyFor, getCopyLimit,
  type CopyRefusal, type CopyResult,
} from "./copy-check";
export * from "./captions-types";
export { captionLimits, LIMITS_TALL, LIMITS_WIDE } from "./captions-limits";
export { directionOf, readLength, splitLines } from "./captions-text";
export { buildCues, groupWords } from "./captions-build";
export { assertCaptions, checkCues } from "./captions-check";
export { stamp, toSrt, toVtt } from "./captions-write";
export { burnInPlan, type BurnPlan, type PlanItem } from "./captions-plan";

export * from "./dooh-types";
export { DOOH_SOURCES } from "./dooh-sources";
export { DOOH_PROFILES, getDoohProfile } from "./dooh-data";
export {
  checkDoohFile, checkDoohMeasured, type DoohCheck,
} from "./dooh-check";
export {
  ARABIC_LETTER_MARGIN, capHeightPx, checkLegibility, CONTRAST_FLOOR,
  CONTRAST_OUTDOOR, contrastRatio, LETTER_BANDS, letterNeed,
  physicalCm, pixelsPerMetre, resolutionFor,
  type LetterNeed, type TextInput, type TextVerdict,
} from "./dooh-legibility";
export * from "./market-index";
