// Where the tokens live. Memory by default; a phone app plugs in its
// secure storage (Expo SecureStore, the Keychain) through the adapter.
export type StoredTokens = {
  accessToken: string; refreshToken: string;
  /** Epoch milliseconds, worked out from `expiresIn` when received. */
  accessExpiresAt: number; refreshExpiresAt: number; device: string;
};
type Maybe<T> = T | Promise<T>;
export interface TokenStore {
  get(): Maybe<StoredTokens | null>;
  set(t: StoredTokens): Maybe<void>;
  clear(): Maybe<void>;
}

export function memoryStore(): TokenStore {
  let held: StoredTokens | null = null;
  return { get: () => held, set: (t) => { held = t; },
    clear: () => { held = null; } };
}

/** The three calls of expo-secure-store that the adapter needs. */
export interface SecureStoreLike {
  getItemAsync(key: string): Promise<string | null>;
  setItemAsync(key: string, value: string): Promise<void>;
  deleteItemAsync(key: string): Promise<void>;
}

const KEYS = ["accessToken", "refreshToken", "accessExpiresAt",
  "refreshExpiresAt", "device"] as const;

function parse(raw: string | null): StoredTokens | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Record<string, unknown>;
    return KEYS.every((k) => k in v) ? v as StoredTokens : null;
  } catch { return null; }
}

export function secureStoreAdapter(s: SecureStoreLike,
  key = "mubinflow.marketing.tokens"): TokenStore {
  return {
    get: async () => parse(await s.getItemAsync(key)),
    set: (t) => s.setItemAsync(key, JSON.stringify(t)),
    clear: () => s.deleteItemAsync(key),
  };
}
