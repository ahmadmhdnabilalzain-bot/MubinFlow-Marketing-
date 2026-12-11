// The new rows together, and a lookup. The lead joins this to index.ts.
import { AUDIO_PROFILES } from "./audio-data";
import { BROADCAST_PROFILES } from "./broadcast-data";
import { DISPLAY_PROFILES } from "./display-data";
import { EMAIL_PROFILES } from "./email-data";
import type { ExtraProfile } from "./market-core";
import { MARKET_PROFILES } from "./market-data";

export {
  ALL_SOURCES, EXTRA_NOT_FOUND, EXTRA_SOURCES, ExtraPlatform,
  ExtraProfile,
} from "./market-core";
export {
  checkExtraFile, checkExtraMeasured, extraReadOn, extraStaleness,
} from "./market-check";
export { checkAudioFile, checkAudioMeasured } from "./audio-check";
export { checkEmailHtml, type EmailReport } from "./email-check";

/** Every new row. */
export const EXTRA_PROFILES: readonly ExtraProfile[] = [
  ...DISPLAY_PROFILES, ...MARKET_PROFILES, ...AUDIO_PROFILES,
  ...BROADCAST_PROFILES, ...EMAIL_PROFILES,
];

export const getExtraProfile = (id: string): ExtraProfile | undefined =>
  EXTRA_PROFILES.find((p) => p.id === id);

export const extraProfilesFor = (platform: string, placement?: string) =>
  EXTRA_PROFILES.filter((p) => p.platform === platform
    && (placement === undefined || p.placement === placement));
