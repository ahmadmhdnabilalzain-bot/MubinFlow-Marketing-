// What the adapter takes. The key comes only through the Secrets
// port and goes out in one header; nothing here holds a value.
import type {
  MarketingAdapterCapability, MarketingClock, MarketingSecrets,
} from "@payroll/marketing/marketing";

export type HttpRequest = {
  method: "GET" | "POST"; url: string;
  headers: Record<string, string>; body?: string;
  /** Most bytes of answer to read; more is cut and flagged. */
  maxBytes?: number;
};
export type HttpResponse = {
  status: number; headers: Record<string, string>; body: Uint8Array;
  /** The answer was longer than `maxBytes` and was not read. */
  truncated?: boolean;
};
/** The HTTP seam: tests script it, a live run uses `fetch`. */
export type Http = (r: HttpRequest) => Promise<HttpResponse>;

export type KeyConfig = {
  secrets: MarketingSecrets; cap: MarketingAdapterCapability;
  /** Who holds the operator's provider key in Secrets. */
  holder: string;
  /** The host's name for the key and its reference; no reference
   * means "not connected". */
  slot: { name: string; ref?: string };
};

/** Bounds of one run; every one has a low default. */
export type Bounds = {
  /** Most posts one run may ask for; 30. */
  maxPosts?: number;
  /** Most one run may cost, in micro-dollars, by the
   * price table; 100000 (USD 0.10). */
  maxRunMicros?: number;
  /** Milliseconds one run may take; 120000 (the provider's own
   * limit for this call is 300 seconds). */
  timeoutMs?: number;
  /** Most bytes of one answer; 5000000. Over it, the run is
   * refused. */
  maxBytes?: number;
  /** The lifetime spend, in micro-dollars, past which the host is
   * told (`overTotal`); no call is refused for it. 2000000 (USD 2). */
  maxTotalMicros?: number;
};

export type PublicProviderOptions = {
  clock: MarketingClock; keys: KeyConfig; http?: Http;
  bounds?: Bounds;
  /** Told once when the spend first passes `maxTotalMicros`. */
  overTotal?: (client: string | undefined, spentMicros: number) => unknown;
  /** A price table older than this many days refuses; 45. */
  maxPriceAgeDays?: number;
  /** The vendor's cache window for every call (`1d` to `30d`): a
   * copy that young is answered free. Unset, every call is live. */
  cacheMaxAge?: "1d" | "3d" | "7d" | "14d" | "30d";
};
