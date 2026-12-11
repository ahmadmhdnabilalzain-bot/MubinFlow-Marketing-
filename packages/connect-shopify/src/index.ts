// The Shopify connector: reads a client's products, collections and
// search through the Storefront API in a market (the UAE in AED, with
// Arabic when asked), makes and edits a cart, and hands back the
// checkout address the shopper is sent to. The card is taken on
// Shopify's page. Every answer is `ok` or a refusal with a code
// (`src/call.ts`); what Shopify says is data. The token comes from
// Secrets (purpose `site-integration`), one call at a time. See README.
import { marketingGuard } from "@payroll/marketing/marketing";
import * as cart from "./cart";
import { DEFAULT_PURPOSE, type Ctx, type ShopifyOptions } from "./ctx";
import { fetchHttp, withTimeout } from "./http";
import * as read from "./read";
import { setupCheck } from "./setup";

export type { ShopifyOptions, Store } from "./ctx";
export { DEFAULT_PURPOSE, DEFAULT_VERSION } from "./ctx";
export type { Http, HttpRequest, HttpResponse } from "./http";
export { fetchHttp, withTimeout } from "./http";
export type { Code } from "./call";
export type { Market } from "./market";
export { UAE_EN } from "./market";
export { showPrice, minorOf, type Money, type Shown } from "./price";
export { MAX_PAGE } from "./queries";

export type ShopifyConnector = ReturnType<typeof createShopifyConnector>;

export function createShopifyConnector(o: ShopifyOptions) {
  const ctx: Ctx = { o: { purpose: DEFAULT_PURPOSE, ...o },
    http: withTimeout(o.http ?? fetchHttp, o.timeoutMs ?? 30_000),
    blocked: new Map(), known: new Set() };
  type In = object | null | undefined;
  const on = <T>(f: (c: Ctx, client: string, i: In) => T) =>
    (client: string, input?: In) => f(ctx, client, input);
  return marketingGuard({
    /** Free first: is the store ready for this market? */
    setupCheck: on(setupCheck),
    readProducts: on(read.products), readProduct: on(read.oneProduct),
    readCollections: on(read.collections),
    readCollection: on(read.oneCollection), search: on(read.search),
    cartCreate: on(cart.create), cartAdd: on(cart.add),
    cartUpdate: on(cart.update), cartRemove: on(cart.remove),
    cartGet: on(cart.get),
    /** The only address a shopper is sent to. */
    checkoutRedirect: on(cart.checkoutRedirect),
  }, "invalid-input");
}
