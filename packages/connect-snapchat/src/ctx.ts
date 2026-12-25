// What the connector holds: the ports it works through, the seam, and
// the memory of when Snapchat said to come back.
import type {
  MarketingAdapterCapability, MarketingClock, MarketingFiles,
  MarketingSecrets, MarketingStore,
} from "@payroll/marketing/marketing";
import type { Http } from "./http";
import type { SnapLedger } from "./ledger";

/** What a checker is asked, and answers. */
export type FileCheck = (i: {
  rateClass?: string | undefined;
  client: string; platform: "snapchat"; kind: string; file: string;
  bytes: Uint8Array;
}) => Promise<{ ok: true } | { ok: false; differences: string[] }>;

/** What the host gives `createSnapchatConnector`. */
export type SnapchatOptions = {
  store: MarketingStore; secrets: MarketingSecrets;
  /** Covers the purpose `platform-token`. */
  adapter: MarketingAdapterCapability; clock: MarketingClock;
  /** The seam; `fetch` with a time bound if unset. */
  http?: Http; timeoutMs?: number;
  /** The most bytes of one answer; 2 MB if unset. */
  maxBytes?: number;
  /** What each idempotency key has done. Memory if unset, which a
   * restart forgets: a host must give a durable one. */
  ledger?: SnapLedger;
  /** Bytes of a file. */
  files?: Pick<MarketingFiles, "read">;
  /** Called before any upload; a file that fails is refused. */
  check?: FileCheck;
  /** The OAuth app's id and secret, sealed under the purpose
   * `platform-app`; `adapter` covers that purpose alone. */
  app?: { holder: string; idRef: string; secretRef: string;
    adapter: MarketingAdapterCapability };
};

export type SnapCtx = {
  o: SnapchatOptions; http: Http; ledger: SnapLedger;
  /** `client|platform` to the instant (ms) calls may resume. */
  blocked: Map<string, number>;
  /** Every secret seen, so none can appear in a message. */
  known: Set<string>;
  /** In-flight calls by key, and token refreshes by client. */
  flying: Map<string, Promise<unknown>>;
};

export const BUSINESS = "https://businessapi.snapchat.com";
export const ACCOUNTS = "https://accounts.snapchat.com";
export const TOKEN_PURPOSE = "platform-token";
export const APP_PURPOSE = "platform-app";
/** The only scope the Public Profile pages name for this API. */
export const SCOPE = "snapchat-profile-api";
/** Seconds an access token lives, per the authentication page. */
export const TOKEN_SECONDS = 3600;
/** How long to wait after a 429 when no header says (not found). */
export const DEFAULT_WAIT_SECONDS = 60;
