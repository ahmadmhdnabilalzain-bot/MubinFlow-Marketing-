// What the connector holds: the ports it works through, the seam, and
// the memory of when LinkedIn said to come back.
import type {
  MarketingAdapterCapability, MarketingClock, MarketingFiles,
  MarketingSecrets, MarketingStore,
} from "@payroll/marketing/marketing";
import type { Http } from "./http";
import type { LiLedger } from "./ledger";

/** What the host gives `createLinkedInConnector`. */
export type LiOptions = {
  store: MarketingStore; secrets: MarketingSecrets;
  /** Covers the purpose `platform-token`. */
  adapter: MarketingAdapterCapability; clock: MarketingClock;
  /** The seam; `fetch` with a time bound if unset. */
  http?: Http; timeoutMs?: number;
  /** The most bytes of one answer; 2 MB if unset. */
  maxBytes?: number;
  /** The version header; the one the versioning page calls latest. */
  version?: string;
  /** What each idempotency key has done; memory if unset, which a
   * restart forgets: a host must give a durable one. */
  ledger?: LiLedger;
  /** Bytes of a file. */
  files?: Pick<MarketingFiles, "read">;
  /** Called before any upload; a file that fails is refused. The
   * delivery profiles' unit builds one. */
  check?: FileCheck;
  /** The return addresses a sign-in may use; none if unset. */
  redirectUris?: string[];
  /** The application's id and secret, sealed by the operator under
   * the purpose `platform-app`. */
  app?: { holder: string; idRef: string; secretRef: string;
    adapter: MarketingAdapterCapability };
};

/** What a checker is asked, and answers. */
export type FileCheck = (i: {
  rateClass?: string | undefined;
  client: string; platform: "linkedin"; kind: "image" | "video"
    | "document"; file: string; bytes: Uint8Array;
}) => Promise<{ ok: true } | { ok: false; differences: string[] }>;

export type LiCtx = {
  o: LiOptions; http: Http; version: string;
  /** `client` to the instant (ms) calls may resume. */
  blocked: Map<string, number>;
  /** Every token seen, so none can appear in a message. */
  known: Set<string>;
  ledger: LiLedger; flying: Map<string, Promise<unknown>>;
};

/** Read on 2026-12-07 (versioning page): the latest is November 2026. */
export const LI_VERSION = "202611";
export const REST = "https://api.linkedin.com/rest";
export const AUTH = "https://www.linkedin.com/oauth/v2";
/** The purpose the application's id and secret are sealed under. */
export const APP_PURPOSE = "platform-app";
/** The purpose a token is sealed under. */
export const TOKEN_PURPOSE = "platform-token";
