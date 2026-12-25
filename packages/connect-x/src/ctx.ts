// What the connector holds: the ports it works through, the seam, and
// the memory of when X said to come back.
import type {
  MarketingAdapterCapability, MarketingClock, MarketingFiles,
  MarketingSecrets, MarketingStore,
} from "@payroll/marketing/marketing";
import type { Http } from "./http";
import type { XLedger } from "./ledger";

/** What the host gives `createXConnector`. */
export type XOptions = {
  store: MarketingStore; secrets: MarketingSecrets;
  /** Covers the purpose `platform-token`. */
  adapter: MarketingAdapterCapability; clock: MarketingClock;
  /** The seam; `fetch` with a time bound if unset. */
  http?: Http; timeoutMs?: number;
  /** The most bytes of one answer; 2 MB if unset. */
  maxBytes?: number;
  /** Waits `ms`; used between looks at a film being processed. */
  sleep?: (ms: number) => Promise<void>;
  /** What each idempotency key has done. Memory if unset, which a
   * restart forgets: a host must give a durable one. */
  ledger?: XLedger;
  /** Bytes of a file. */
  files?: Pick<MarketingFiles, "read">;
  /** Called before any upload; a file that fails is refused. */
  check?: FileCheck;
  /** Looks at a film's processing: at most `max`, `everyMs` apart
   * unless X's `check_after_secs` says otherwise; 6 looks if unset. */
  polls?: { max: number; everyMs: number };
  /** The application's client id and secret, sealed by the operator
   * under the purpose `platform-app`. */
  app?: { holder: string; idRef: string; secretRef: string;
    adapter: MarketingAdapterCapability };
};

/** What a checker is asked, and answers. `kind` is the delivery
 * profile's placement: `image`, `gif` or `video`. */
export type FileCheck = (i: {
  rateClass?: string | undefined;
  client: string; platform: "x"; kind: string; file: string;
  bytes: Uint8Array;
}) => Promise<{ ok: true } | { ok: false; differences: string[] }>;

export type XCtx = {
  o: XOptions; http: Http;
  /** `client` to the instant (ms) calls may resume. */
  blocked: Map<string, number>;
  /** Every token and secret seen, so none can appear in a message. */
  known: Set<string>;
  ledger: XLedger; flying: Map<string, Promise<unknown>>;
};

export const API = "https://api.x.com";
export const AUTHORIZE = "https://x.com/i/oauth2/authorize";
export const APP_PURPOSE = "platform-app";
export const TOKEN_PURPOSE = "platform-token";
/** Scopes the sign-in asks for (the scopes table, read 2026-12-07). */
export const SCOPES = ["tweet.read", "tweet.write", "users.read",
  "offline.access", "media.write", "tweet.moderate.write"] as const;
