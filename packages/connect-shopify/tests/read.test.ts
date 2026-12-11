import { describe, expect, it } from "vitest";
import {
  CLIENT, data, json, money, productNode, rig, SHOP, type Route,
} from "./kit";

const list: Route = () => data({ products: { nodes: [productNode()],
  pageInfo: { hasNextPage: true, endCursor: "CUR1" } } });

describe("reading products", () => {
  it("asks the store's endpoint in the market, token in a header only",
    async () => {
      const { shop, seen, token } = await rig(list);
      const r: any = await shop.readProducts(CLIENT, { market: {
        country: "AE", language: "AR" }, first: 10, query: "bread" });
      expect(r).toMatchObject({ ok: true, next: "CUR1",
        market: { country: "AE", language: "AR" },
        products: [{ handle: "sourdough", available: true,
          from: { amount: "21.00", currency: "AED" },
          variants: [{ id: "gid://shopify/ProductVariant/11" }] }],
        warnings: [] });
      const q = seen[0]!;
      expect(q.req.url).toBe(`https://${SHOP}/api/2026-10/graphql.json`);
      expect(q.req.headers["shopify-storefront-private-token"])
        .toBe(token);
      expect(q.req.url + q.query + JSON.stringify(q.variables))
        .not.toContain(token);
      expect(q.variables).toMatchObject({ country: "AE", language: "AR",
        first: 10, after: null, query: "bread" });
      expect(q.query).toContain("tags");
      expect(JSON.stringify(r)).not.toContain(token);
    });
  it("defaults to the UAE in English, one page of twenty", async () => {
    const { shop, seen } = await rig(list);
    await shop.readProducts(CLIENT);
    expect(seen[0]!.variables).toMatchObject({ country: "AE",
      language: "EN", first: 20 });
  });
  it("uses the public header for a public token, none when tokenless",
    async () => {
      const pub = await rig(list, { store: { tokenKind: "public" } });
      await pub.shop.readProducts(CLIENT);
      expect(pub.seen[0]!.req.headers[
        "x-shopify-storefront-access-token"]).toBe(pub.token);
      const none = await rig(list, { tokenless: true,
        opts: { allowTokenless: true } });
      await none.shop.readProducts(CLIENT);
      const h = none.seen[0]!.req.headers;
      expect(Object.keys(h).filter((k) => k.includes("token")))
        .toEqual([]);
      expect(none.seen[0]!.query).not.toContain("tags");
    });
  it("sends the buyer's address only with a private token", async () => {
    const priv = await rig(list);
    await priv.shop.readProducts(CLIENT, { buyerIp: "203.0.113.9" });
    expect(priv.seen[0]!.req.headers["shopify-storefront-buyer-ip"])
      .toBe("203.0.113.9");
    await priv.shop.readProducts(CLIENT, { buyerIp: "x; drop" });
    expect(priv.seen[1]!.req.headers["shopify-storefront-buyer-ip"])
      .toBeUndefined();
    const pub = await rig(list, { store: { tokenKind: "public" } });
    await pub.shop.readProducts(CLIENT, { buyerIp: "203.0.113.9" });
    expect(pub.seen[0]!.req.headers["shopify-storefront-buyer-ip"])
      .toBeUndefined();
  });
  it("warns when the UAE market shows another currency", async () => {
    const { shop } = await rig(() => data({ products: { nodes: [
      productNode({ priceRange: { minVariantPrice: money("5", "USD"),
        maxVariantPrice: money("9", "USD") } })],
    pageInfo: { hasNextPage: false } } }));
    const r: any = await shop.readProducts(CLIENT);
    expect(r.next).toBeNull();
    expect(r.warnings[0]).toContain("AED");
    expect(r.warnings[0]).toContain("USD");
  });
  it.each([
    ["first of 0", { first: 0 }], ["first of 51", { first: 51 }],
    ["a fractional first", { first: 1.5 }],
    ["a lower-case country", { market: { country: "ae",
      language: "AR" } }],
    ["a bad language", { market: { country: "AE", language: "arabic" } }],
    ["a control mark in the cursor", { cursor: "a\nb" }],
    ["a long query", { query: "x".repeat(201) }],
  ])("refuses %s and sends nothing", async (_n, input) => {
    const { shop, seen } = await rig(list);
    expect(await shop.readProducts(CLIENT, input))
      .toMatchObject({ ok: false, code: "invalid-input" });
    expect(seen).toHaveLength(0);
  });
});

describe("one product, collections, search", () => {
  it("reads a product by handle, or says not found", async () => {
    const a = await rig(() => data({ product: productNode({
      descriptionHtml: "<p>Fresh</p>" }) }));
    expect(await a.shop.readProduct(CLIENT, { handle: "sourdough" }))
      .toMatchObject({ ok: true,
        product: { descriptionHtml: "<p>Fresh</p>" } });
    const b = await rig(() => data({ product: null }));
    expect(await b.shop.readProduct(CLIENT, { handle: "nope" }))
      .toMatchObject({ ok: false, code: "not-found" });
    expect(await b.shop.readProduct(CLIENT, {}))
      .toMatchObject({ code: "invalid-input" });
  });
  it("passes an Arabic handle as a variable, never inside the query",
    async () => {
      const { shop, seen } = await rig(() => data({ product: null }));
      const handle = "خبز-\"} injected {";
      await shop.readProduct(CLIENT, { handle });
      expect(seen[0]!.variables.handle).toBe(handle);
      expect(seen[0]!.query).not.toContain("injected");
    });
  it("lists collections and a collection's products", async () => {
    const c = await rig(() => data({ collections: { nodes: [{
      id: "gid://shopify/Collection/1", handle: "bread", title: "Bread",
      description: "All bread", image: null }],
    pageInfo: { hasNextPage: false } } }));
    expect(await c.shop.readCollections(CLIENT)).toMatchObject({
      ok: true, collections: [{ handle: "bread" }], next: null });
    const p = await rig(() => data({ collection: {
      id: "gid://shopify/Collection/1", handle: "bread", title: "Bread",
      description: "", products: { nodes: [productNode()],
        pageInfo: { hasNextPage: false } } } }));
    expect(await p.shop.readCollection(CLIENT, { handle: "bread" }))
      .toMatchObject({ ok: true, products: [{ handle: "sourdough" }] });
    const n = await rig(() => data({ collection: null }));
    expect(await n.shop.readCollection(CLIENT, { handle: "x" }))
      .toMatchObject({ code: "not-found" });
  });
  it("searches with a term", async () => {
    const { shop, seen } = await rig(() => data({ search: { totalCount: 1,
      nodes: [productNode(), {}], pageInfo: { hasNextPage: false } } }));
    expect(await shop.search(CLIENT, { term: "bread" })).toMatchObject({
      ok: true, total: 1, products: [{ handle: "sourdough" }] });
    expect(seen[0]!.variables.term).toBe("bread");
    expect(await shop.search(CLIENT, { term: "" }))
      .toMatchObject({ code: "invalid-input" });
  });
});

describe("when the call goes wrong", () => {
  it("refuses with no store, a bad store name or no token", async () => {
    const none = await rig(list, { store: null });
    expect(await none.shop.readProducts(CLIENT))
      .toMatchObject({ code: "not-connected" });
    const evil = await rig(list, { store: { domain: "evil.example.com" } });
    expect(await evil.shop.readProducts(CLIENT))
      .toMatchObject({ code: "not-connected" });
    expect(evil.seen).toHaveLength(0);
    const tokenless = await rig(list, { tokenless: true });
    const r = await tokenless.shop.readProducts(CLIENT);
    expect(r).toMatchObject({ code: "not-connected" });
    expect(JSON.stringify(r)).toContain("Headless");
    expect(tokenless.seen).toHaveLength(0);
  });
  it("remembers THROTTLED and asks again only after the wait",
    async () => {
      let n = 0;
      const { shop, seen, clock } = await rig(() => (n++ === 0
        ? json(200, { errors: [{ message: "Throttled",
          extensions: { code: "THROTTLED" } }] }) : list({} as any)));
      expect(await shop.readProducts(CLIENT))
        .toMatchObject({ code: "rate-limited" });
      expect(await shop.readProducts(CLIENT))
        .toMatchObject({ code: "rate-limited" });
      expect(seen).toHaveLength(1);
      clock.advance(11_000);
      expect(await shop.readProducts(CLIENT)).toMatchObject({ ok: true });
    });
  it("names a lapsed token and a missing scope", async () => {
    const d = await rig(() => json(200, { errors: [{ message: "denied",
      extensions: { code: "ACCESS_DENIED" } }] }));
    expect(await d.shop.readProducts(CLIENT))
      .toMatchObject({ code: "token-lapsed" });
    const u = await rig(() => json(401, {}));
    expect(await u.shop.readProducts(CLIENT))
      .toMatchObject({ code: "token-lapsed" });
  });
  it("passes other failures on without the token", async () => {
    const s = await rig(() => json(430, {}));
    expect(await s.shop.readProducts(CLIENT))
      .toMatchObject({ code: "platform-error" });
    const t = await rig(() => "throw");
    const r = await t.shop.readProducts(CLIENT);
    expect(r).toMatchObject({ code: "platform-error" });
    expect(JSON.stringify(r)).not.toContain(t.token);
    const g = await rig(() => json(200, { errors: [{ message:
      "Field 'x' doesn't exist" }] }));
    expect(JSON.stringify(await g.shop.readProducts(CLIENT)))
      .toContain("doesn't exist");
  });
  it("pins a valid API version only", async () => {
    const { shop, seen } = await rig(list, { opts: { version: "latest" } });
    expect(await shop.readProducts(CLIENT))
      .toMatchObject({ code: "invalid-input" });
    expect(seen).toHaveLength(0);
  });
});
