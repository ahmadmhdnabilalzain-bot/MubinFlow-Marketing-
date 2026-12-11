// Opens Sync's key for one call, through `keys.ts`. "sync" is not yet a
// `ProviderId` (`types.ts` is not edited by this unit), so the slot is
// read under that name with one cast; adding "sync" to `ProviderId`
// removes the cast and changes nothing else.
import { openKey } from "./keys";
import type { KeyConfig, ProviderId } from "./types";

export const openSyncKey = (k: KeyConfig) =>
  openKey(k, "sync" as ProviderId);
