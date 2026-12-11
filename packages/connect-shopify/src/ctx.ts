// What the host gives the Shopify connector, and what it holds while
// it runs. One store and one token per client, sealed in Secrets.
import type {
  MarketingAdapterCapability, MarketingClock, MarketingSecrets,
} from "@payroll/marketing/marketing";
import type { Http } from "./http";

export const DEFAULT_PURPOSE = "site-integration";
/** Read 2026-12-11 on shopify.dev: 2026-10 is the latest version.
 * Pin one and move it each quarter. */
export const DEFAULT_VERSION = "2026-10";

/** The client's store, from the host's own records. */
export type Store = {
  /** `<name>.myshopify.com`, nothing else. */
  domain: string;
  /** The reference of the sealed token; none means tokenless. */
  tokenRef?: string;
  /** `public` goes in `X-Shopify-Storefront-Access-Token` (safe in a
   * browser); `private` in `Shopify-Storefront-Private-Token`, which
   * stays on our server. Default `private`. */
  tokenKind?: "public" | "private";
  /** Hosts besides the store's own that a checkout address may use,
   * normally the primary domain (see `setupCheck`). */
  checkoutHosts?: string[];
};

export type ShopifyOptions = {
  secrets: MarketingSecrets;
  /** Covers `purpose` (default `site-integration`). */
  adapter: MarketingAdapterCapability; clock: MarketingClock;
  store: (client: string) => Store | undefined;
  purpose?: string; version?: string;
  /** Tokenless access reaches products, collections, search and the
   * cart at a complexity limit of 1,000; off unless the host says. */
  allowTokenless?: boolean;
  http?: Http; timeoutMs?: number; maxBytes?: number;
  /** How long to wait after Shopify says THROTTLED; ours, because the
   * page gives none. */
  waitMs?: number;
};

export type Ctx = {
  o: ShopifyOptions; http: Http;
  blocked: Map<string, number>; known: Set<string>;
};
