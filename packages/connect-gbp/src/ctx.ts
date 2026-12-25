// What the connector holds: the ports it works through, the seam, the
// access tokens it has made, and when Google said to come back.
import type {
  MarketingAdapterCapability, MarketingClock, MarketingFiles,
  MarketingSecrets, MarketingStore,
} from "@payroll/marketing/marketing";
import type { GbpLedger } from "./ledger";
import type { Http } from "./http";

/** What the host gives `createGbpConnector`. */
export type GbpOptions = {
  store: MarketingStore; secrets: MarketingSecrets;
  /** Covers the purpose `platform-token`. */
  adapter: MarketingAdapterCapability; clock: MarketingClock;
  /** The seam; `fetch` with a time bound if unset. */
  http?: Http; timeoutMs?: number;
  /** The most bytes of one answer; 2 MB if unset. */
  maxBytes?: number;
  /** What each idempotency key has done; see `ledger.ts`. Memory if
   * unset, which a restart forgets: a host must give a durable one. */
  ledger?: GbpLedger;
  /** Bytes of a file, and a short-lived public address for it. */
  files?: Pick<MarketingFiles, "read" | "publicAddress">;
  /** Seconds a file's public address lasts; 1 hour if unset. */
  addressTtlSeconds?: number;
  /** Called before any address is made; a file that fails is
   * refused. The delivery profiles' unit builds one. */
  check?: FileCheck;
  /** The Google Cloud project's OAuth client, sealed by the operator
   * under the purpose `platform-app`; `holder` is who they are sealed
   * for and `adapter` covers that purpose alone. */
  app?: { holder: string; idRef: string; secretRef: string;
    adapter: MarketingAdapterCapability };
};

/** What a checker is asked, and answers. */
export type FileCheck = (i: {
  rateClass?: string | undefined;
  client: string; platform: "google-business-profile"; kind: string;
  file: string; bytes: Uint8Array;
}) => Promise<{ ok: true } | { ok: false; differences: string[] }>;

export type GbpCtx = {
  o: GbpOptions; http: Http;
  /** `client|platform` to the instant (ms) calls may resume. */
  blocked: Map<string, number>;
  /** Every secret seen, so none can appear in a message. */
  known: Set<string>;
  /** Access tokens made from a refresh token, by client, and the
   * instant (ms) each stops being used. Never stored anywhere. */
  access: Map<string, { token: string; until: number }>;
  ledger: GbpLedger; flying: Map<string, Promise<unknown>>;
};

/** The scope every call needs (the pages read 2026-12-07). */
export const SCOPE = "https://www.googleapis.com/auth/business.manage";
/** The purpose the OAuth client's id and secret are sealed under. */
export const APP_PURPOSE = "platform-app";
/** The purpose a credential is sealed under. */
export const TOKEN_PURPOSE = "platform-token";
export const PLATFORM = "google-business-profile" as const;
/** Seconds to wait when Google says "too many" and gives no time:
 * the quotas are counted per minute. */
export const WAIT_SECONDS = 60;

export const HOSTS = {
  v4: "https://mybusiness.googleapis.com/v4",
  accounts: "https://mybusinessaccountmanagement.googleapis.com/v1",
  info: "https://mybusinessbusinessinformation.googleapis.com/v1",
  perf: "https://businessprofileperformance.googleapis.com/v1",
  auth: "https://accounts.google.com/o/oauth2/v2/auth",
  token: "https://oauth2.googleapis.com/token",
} as const;
