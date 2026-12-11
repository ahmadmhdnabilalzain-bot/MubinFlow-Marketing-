// Reads: products, one product, collections, one collection's
// products, and search. One page a call; `next` is the cursor for the
// following page. Every read says what market it was asked in and warns
// when that market shows the wrong money.
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { gql, type Ans, type Json } from "./call";
import type { Ctx } from "./ctx";
import {
  contextOf, currencyWarnings, marketOf, type Market,
} from "./market";
import * as q from "./queries";
import { collection, pageOf, product } from "./shape";

export type In = Json | null | undefined;
const bad = (m: string) => marketingRefuse("invalid-input", m);
const TEXT = /^[^\u0000-\u001f\u007f]{1,200}$/u;

type Common = { market: Market; first: number; after: string | null;
  buyerIp?: string };

/** The shared inputs, checked before any call is made. */
export function common(input: In) {
  const m = marketOf(input);
  if (!("market" in m)) return m;
  const first = input?.first ?? 20;
  if (!Number.isInteger(first) || first < 1 || first > q.MAX_PAGE) {
    return bad(`first: a whole number from 1 to ${q.MAX_PAGE}`);
  }
  const after = input?.cursor ?? null;
  if (after !== null && (typeof after !== "string"
    || !TEXT.test(after))) return bad("cursor: the text a read gave");
  const ip = input?.buyerIp;
  return { ok: true as const, c: { market: m.market, first, after,
    ...(typeof ip === "string" ? { buyerIp: ip } : {}) } };
}

const hasToken = (ctx: Ctx, client: string) =>
  !!ctx.o.store(client)?.tokenRef;

/** One call in the market, with the buyer's address when given. */
function ask(ctx: Ctx, client: string, c: Common, query: string,
  more: Json = {}, paged = true) {
  return gql(ctx, client, { query, variables: { ...contextOf(c.market),
    ...(paged ? { first: c.first, after: c.after } : {}), ...more },
  ...(c.buyerIp ? { buyerIp: c.buyerIp } : {}) });
}

const text = (v: unknown, name: string) => typeof v === "string"
  && TEXT.test(v) ? null : bad(`${name}: text, 1 to 200 characters`);

export async function products(ctx: Ctx, client: string, input: In):
Ans<object> {
  const c = common(input);
  if (!("c" in c)) return c;
  const query = input?.query ?? "";
  if (query !== "" && text(query, "query")) return text(query, "query")!;
  const r = await ask(ctx, client, c.c, q.PRODUCTS(hasToken(ctx, client)),
    { query: query || null });
  if (!r.ok) return r;
  const n = r.data.products?.nodes ?? [];
  return marketingOk({ market: c.c.market, products: n.map(product),
    ...pageOf(r.data.products), warnings: currencyWarnings(c.c.market,
      n) });
}

export async function oneProduct(ctx: Ctx, client: string, input: In):
Ans<object> {
  const c = common(input);
  if (!("c" in c)) return c;
  const e = text(input?.handle, "handle");
  if (e) return e;
  const r = await ask(ctx, client, c.c, q.PRODUCT(hasToken(ctx, client)),
    { handle: input?.handle }, false);
  if (!r.ok) return r;
  if (!r.data.product) return marketingRefuse("not-found",
    "no product has that handle in this market");
  return marketingOk({ market: c.c.market,
    product: product(r.data.product),
    warnings: currencyWarnings(c.c.market, r.data.product) });
}

export async function collections(ctx: Ctx, client: string, input: In):
Ans<object> {
  const c = common(input);
  if (!("c" in c)) return c;
  const r = await ask(ctx, client, c.c, q.COLLECTIONS);
  if (!r.ok) return r;
  return marketingOk({ market: c.c.market, ...pageOf(r.data.collections),
    collections: (r.data.collections?.nodes ?? []).map(collection) });
}

export async function oneCollection(ctx: Ctx, client: string, input: In):
Ans<object> {
  const c = common(input);
  if (!("c" in c)) return c;
  const e = text(input?.handle, "handle");
  if (e) return e;
  const r = await ask(ctx, client, c.c,
    q.COLLECTION(hasToken(ctx, client)), { handle: input?.handle });
  if (!r.ok) return r;
  const col = r.data.collection;
  if (!col) return marketingRefuse("not-found",
    "no collection has that handle in this market");
  const n = col.products?.nodes ?? [];
  return marketingOk({ market: c.c.market, collection: collection(col),
    products: n.map(product), ...pageOf(col.products),
    warnings: currencyWarnings(c.c.market, n) });
}

export async function search(ctx: Ctx, client: string, input: In):
Ans<object> {
  const c = common(input);
  if (!("c" in c)) return c;
  const e = text(input?.term, "term");
  if (e) return e;
  const r = await ask(ctx, client, c.c, q.SEARCH(hasToken(ctx, client)),
    { term: input?.term });
  if (!r.ok) return r;
  const n = (r.data.search?.nodes ?? []).filter((x: Json) => x?.id);
  return marketingOk({ market: c.c.market, total: r.data.search
    ?.totalCount ?? n.length, products: n.map(product),
  ...pageOf(r.data.search), warnings: currencyWarnings(c.c.market, n) });
}
