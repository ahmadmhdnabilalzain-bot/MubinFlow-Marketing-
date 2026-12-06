// What the connector holds: the ports it works through, the seam, and
// the memory of when a platform said to come back.
import type {
  MarketingAdapterCapability, MarketingClock, MarketingSecrets,
  MarketingStore,
} from "@payroll/marketing/marketing";
import type { Http } from "./http";

/** What the host gives `createMetaConnector`. */
export type MetaOptions = {
  store: MarketingStore; secrets: MarketingSecrets;
  /** Covers the purpose `platform-token`. */
  adapter: MarketingAdapterCapability; clock: MarketingClock;
  /** The seam; `fetch` with a time bound if unset. */
  http?: Http; timeoutMs?: number;
  /** The most bytes of one answer; 2 MB if unset. */
  maxBytes?: number;
  /** Waits `ms`; used to slow down when Meta's usage is high. */
  sleep?: (ms: number) => Promise<void>;
  /** The Graph API version; the one the pages call latest. */
  version?: string;
};

export type MetaCtx = {
  o: MetaOptions; http: Http; version: string;
  /** `client|platform` to the instant (ms) calls may resume. */
  blocked: Map<string, number>;
  /** Every token seen, so none can appear in a message. */
  known: Set<string>;
  /** Whether Meta's usage was above the slow-down line last time. */
  slow: boolean;
};

/** Usage (percent) above which calls are spaced out. */
export const SLOW_ABOVE = 80;
/** The gap kept between calls while usage is above the line. */
export const SLOW_GAP_MS = 2000;
/** Key that holds every call of the application. */
export const APP_KEY = "*";

/** The version the pages read on 2026-12-06 call the latest. */
export const GRAPH_VERSION = "v27.0";
export const GRAPH_HOST = "https://graph.facebook.com";
/** The purpose a token is sealed under. */
export const TOKEN_PURPOSE = "platform-token";
