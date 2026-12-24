// What the connector holds: the ports it works through, the seam, and
// the memory of when TikTok said to come back.
import type {
  MarketingAdapterCapability, MarketingClock, MarketingFiles,
  MarketingSecrets, MarketingStore,
} from "@payroll/marketing/marketing";
import type { Http } from "./http";
import type { TtLedger } from "./ledger";

/** What the host gives `createTikTokConnector`. */
export type TikTokOptions = {
  store: MarketingStore; secrets: MarketingSecrets;
  /** Covers the purpose `platform-token`. */
  adapter: MarketingAdapterCapability; clock: MarketingClock;
  /** The seam; `fetch` with a time bound if unset. */
  http?: Http; timeoutMs?: number;
  /** The most bytes of one answer; 2 MB if unset. */
  maxBytes?: number;
  /** Waits `ms`; used between looks at a post's status. */
  sleep?: (ms: number) => Promise<void>;
  /** What each idempotency key has done; see `ledger.ts`. Memory if
   * unset, which a restart forgets: a host must give a durable one. */
  ledger?: TtLedger;
  /** Bytes of a file, and a short-lived public address for it. */
  files?: Pick<MarketingFiles, "read" | "publicAddress"> & Partial<
  Pick<MarketingFiles, "readToFile">>;
  /** Seconds a file's public address lasts; 1 hour if unset (the
   * page gives the pull one hour to finish). */
  addressTtlSeconds?: number;
  /** Called before any send; a file that fails is refused. The
   * delivery profiles' unit builds one. */
  check?: FileCheck;
  /** How a post is waited for: at most `max` looks, `everyMs` apart;
   * 6 looks 5 seconds apart if unset (the status page: no time limit
   * is promised). */
  polls?: { max: number; everyMs: number };
  /** The most pages of videos one read walks; 5 if unset. */
  maxPages?: number;
  /** The most bytes of one chunk of a film; 32 MB if unset. */
  chunkBytes?: number;
  /** The return addresses a sign-in may use; none if unset. */
  redirectUris?: string[];
  /** The advertising (API for Business) application, sealed like
   * `app`: TikTok advertising is linked from its own sign-in. */
  businessApp?: { holder: string; idRef: string; secretRef: string;
    adapter: MarketingAdapterCapability };
  /** The application's key and secret, sealed by the operator under
   * the purpose `platform-app`; `adapter` covers that purpose alone. */
  app?: { holder: string; keyRef: string; secretRef: string;
    adapter: MarketingAdapterCapability };
};

/** What a checker is asked, and answers. `profile` is the delivery
 * profile's id for the file. */
export type FileCheck = (i: {
  rateClass?: string | undefined;
  client: string; platform: "tiktok"; kind: string; profile: string;
  file: string; bytes?: Uint8Array;
  /** A film is checked where it lies on disk, never held whole. */
  path?: string;
}) => Promise<{ ok: true } | { ok: false; differences: string[] }>;

export type TtCtx = {
  o: TikTokOptions; http: Http;
  /** `client|path` to the instant (ms) calls may resume. */
  blocked: Map<string, number>;
  /** Every secret seen, so none can appear in a message. */
  known: Set<string>;
  ledger: TtLedger; flying: Map<string, Promise<unknown>>;
};

export const API = "https://open.tiktokapis.com";
/** The purpose the application's key and secret are sealed under. */
export const APP_PURPOSE = "platform-app";
/** The purpose a token is sealed under. */
export const TOKEN_PURPOSE = "platform-token";
/** The sliding window the rate-limit page counts over, in minutes. */
export const WINDOW_MIN = 1;
