// Shared by the tests: a made-up client and store, a token made at run
// time (never a real one), an in-memory vault and a scripted stand-in
// for Shopify. Nothing here makes a live call.
import { randomUUID } from "node:crypto";
import {
  marketingMemorySecrets, marketingTestClock,
} from "../../marketing/src/marketing";
import {
  marketingMintCapabilities,
} from "../../marketing/src/marketing/ports/capability";
import { createShopifyConnector } from "../src";
import type { Http, HttpRequest, ShopifyOptions, Store } from "../src";

export const CLIENT = "demo-bakery";
export const START = "2026-12-11T08:00:00.000Z";
export const SHOP = "demo-bakery.myshopify.com";
const enc = (s: string) => new TextEncoder().encode(s);
const dec = (b: Uint8Array | undefined) => new TextDecoder().decode(b);
export const json = (status: number, v: unknown) => ({ status,
  headers: { "content-type": "application/json" },
  body: enc(JSON.stringify(v)) });
export const data = (d: unknown) => json(200, { data: d });

export type Sent = { req: HttpRequest; query: string; variables: any };
/** What the stand-in answers for one GraphQL call. */
export type Route = (s: Sent) => ReturnType<typeof json> | "throw";

export async function rig(route: Route, over: {
  store?: Partial<Store> | null; opts?: Partial<ShopifyOptions>;
  tokenless?: boolean } = {}) {
  const secrets = marketingMemorySecrets();
  const clock = marketingTestClock(START);
  const minted = marketingMintCapabilities({}, ["site-integration"]);
  if (!minted.ok) throw new Error("mint");
  const token = "shpat_" + randomUUID();
  const s = await secrets.seal(CLIENT, { purpose: "site-integration",
    value: token });
  if (!s.ok) throw new Error("seal");
  const seen: Sent[] = [];
  const http: Http = async (req) => {
    const b = JSON.parse(dec(req.body) || "{}");
    const sent = { req, query: b.query, variables: b.variables };
    seen.push(sent);
    const a = route(sent);
    if (a === "throw") throw new Error(`socket closed ${token}`);
    return a;
  };
  const store = over.store === null ? undefined : { domain: SHOP,
    ...(over.tokenless ? {} : { tokenRef: s.ref }),
    ...over.store } as Store;
  const shop = createShopifyConnector({ secrets,
    adapter: minted.capabilities.adapter, clock: clock.port, http,
    store: (c) => (c === CLIENT ? store : undefined), ...over.opts });
  return { shop, seen, token, clock: clock.test };
}

export const money = (amount: string, currencyCode = "AED") => ({
  amount, currencyCode });
export const productNode = (over: object = {}) => ({
  id: "gid://shopify/Product/1", handle: "sourdough", title: "Sourdough",
  availableForSale: true, productType: "Bread",
  featuredImage: { url: "https://cdn.example/p.jpg", altText: "Loaf",
    width: 800, height: 600 },
  priceRange: { minVariantPrice: money("21.00"),
    maxVariantPrice: money("42.00") },
  variants: { nodes: [{ id: "gid://shopify/ProductVariant/11",
    title: "Large", availableForSale: true, price: money("42.00"),
    compareAtPrice: null, selectedOptions: [{ name: "Size",
      value: "Large" }] }] }, ...over });
export const VARIANT = "gid://shopify/ProductVariant/11";
export const CART = "gid://shopify/Cart/c1-abc?key=k1";
export const cartNode = (over: object = {}) => ({ id: CART,
  checkoutUrl: `https://${SHOP}/cart/c/c1-abc?key=k1`, totalQuantity: 2,
  cost: { subtotalAmount: money("84.00"), totalAmount: money("84.00"),
    checkoutChargeAmount: money("84.00") },
  lines: { nodes: [{ id: "gid://shopify/CartLine/l1", quantity: 2,
    cost: { totalAmount: money("84.00") }, merchandise: { id: VARIANT,
      title: "Large", product: { handle: "sourdough",
        title: "Sourdough" } } }] }, ...over });
