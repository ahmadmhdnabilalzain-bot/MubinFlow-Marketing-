// The display rows, and a lookup.
import { DISPLAY_PROFILES } from "./display-data";
import type { ExtraProfile } from "./market-core";

export {
  ALL_SOURCES, EXTRA_NOT_FOUND, EXTRA_SOURCES, ExtraPlatform,
  ExtraProfile,
} from "./market-core";
export {
  checkExtraFile, checkExtraMeasured, extraReadOn, extraStaleness,
} from "./market-check";

/** Every new row. */
export const EXTRA_PROFILES: readonly ExtraProfile[] = DISPLAY_PROFILES;

export const getExtraProfile = (id: string): ExtraProfile | undefined =>
  EXTRA_PROFILES.find((p) => p.id === id);

export const extraProfilesFor = (platform: string, placement?: string) =>
  EXTRA_PROFILES.filter((p) => p.platform === platform
    && (placement === undefined || p.placement === placement));
