// Opens Sync's key for one call, through `keys.ts`.
import { openKey } from "./keys";
import type { KeyConfig } from "./types";

export const openSyncKey = (k: KeyConfig) => openKey(k, "sync");
