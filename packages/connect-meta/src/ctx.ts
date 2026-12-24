// What the connector holds: the ports it works through, the seam, and
// the memory of when a platform said to come back.
import { MARKETING_META_GRAPH_VERSION } from
  "@payroll/contract/meta-graph-version";
import type {
  MarketingAdapterCapability, MarketingClock, MarketingFiles,
  MarketingSecrets, MarketingStore,
} from "@payroll/marketing/marketing";
import type { MetaLedger } from "./ledger";
import type { Seen } from "./seen";
import type { Http } from "./http";

/** What the host gives `createMetaConnector`. */
export type MetaOptions = {
  store: MarketingStore; secrets: MarketingSecrets;
  /** Covers the purpose `platform-token`. */
  adapter: MarketingAdapterCapability; clock: MarketingClock;
  /** The seam; `fetch` with a time bound if unset. */
  http?: Http; timeoutMs?: number;
  /** The time limit of an upload, in ms; 10 minutes if unset. */
  uploadTimeoutMs?: number;
  /** The most bytes of one answer; 2 MB if unset. */
  maxBytes?: number;
  /** Waits `ms`; used to slow down when Meta's usage is high. */
  sleep?: (ms: number) => Promise<void>;
  /** The phase of the work the host is in (LEDGER 4lh). A call that
   * can start spend is refused below phase 4; closed if unset. */
  phase?: number;
  /** The Graph API version; the one the pages call latest. */
  version?: string;
  /** What each idempotency key has done; see `ledger.ts`. Memory if
   * unset; a host gives a durable one whose `claim` is atomic. */
  ledger?: MetaLedger;
  /** Bytes of a file, and a short-lived public address for it. */
  files?: Pick<MarketingFiles, "read" | "publicAddress"> & Partial<
  Pick<MarketingFiles, "readToFile">>;
  /** Seconds a file's public address lasts; 1 hour if unset. */
  addressTtlSeconds?: number;
  /** Most bytes of a file by platform and kind, over the defaults. */
  fileLimits?: Partial<Record<"instagram" | "facebook",
    { image?: number; video?: number }>>;
  /** Called before any upload; a write that needs a file is refused
   * without one; a file that fails is refused. The
   * delivery profiles' unit builds one. */
  check?: FileCheck;
  /** How a container is waited for: at most `max` looks, `everyMs`
   * apart; 6 looks a minute apart if unset (the guide's advice). */
  polls?: { max: number; everyMs: number };
  /** The return addresses a sign-in may use, each exact. */
  redirectUris?: string[];
  /** The application's id and secret, sealed by the operator under
   * the purpose `platform-app`: `holder` is who they are sealed for,
   * and `adapter` is a capability that covers that purpose alone. */
  app?: { holder: string; idRef: string; secretRef: string;
    adapter: MarketingAdapterCapability };
};

/** What a checker is asked, and answers. */
export type FileCheck = (i: {
  rateClass?: string | undefined;
  client: string; platform: "instagram" | "facebook"; kind: string;
  file: string; bytes?: Uint8Array;
  /** A film is checked where it lies on disk, never held whole. */
  path?: string;
}) => Promise<{ ok: true } | { ok: false; differences: string[] }>;

export type MetaCtx = {
  o: MetaOptions; http: Http; version: string;
  /** `client|platform` to the instant (ms) calls may resume. */
  blocked: Map<string, number>;
  /** Every token seen, so none can appear in a message. */
  known: Seen;
  /** What each idempotency key has done; the in-flight calls by key. */
  ledger: MetaLedger;
  flying: Map<string, { shape: string; job: Promise<unknown> }>;
  /** Whether Meta's usage was above the slow-down line last time. */
  slow: boolean;
};

/** Usage (percent) above which calls are spaced out. */
export const SLOW_ABOVE = 80;
/** The gap kept between calls while usage is above the line. */
export const SLOW_GAP_MS = 2000;
/** Key that holds every call of the application. */
export const APP_KEY = "*";

/** The product's one Meta Graph API version. */
export const GRAPH_VERSION = MARKETING_META_GRAPH_VERSION;
export const GRAPH_HOST = "https://graph.facebook.com";
/** The purpose the application's id and secret are sealed under. */
export const APP_PURPOSE = "platform-app";
/** The purpose a token is sealed under. */
export const TOKEN_PURPOSE = "platform-token";
