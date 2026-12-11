import { describe, expect, it } from "vitest";
import {
  CART, cartNode, CLIENT, data, money, rig, SHOP, VARIANT,
} from "./kit";

const made = (cart: object = cartNode(), userErrors: object[] = []) =>
  () => data({ cartCreate: { cart, userErrors } });
const lines = [{ variant: VARIANT, quantity: 2 }];

describe("a cart and the checkout redirect", () => {
  it("makes a cart in the market and answers the checkout address",
    async () => {
      const { shop, seen } = await rig(made());
      const r: any = await shop.cartCreate(CLIENT, { lines,
        email: "amal@customers.example", market: { country: "AE",
          language: "AR" } });
      expect(r).toMatchObject({ ok: true, checkout: { url:
        `https://${SHOP}/cart/c/c1-abc?key=k1` }, warnings: [],
      cart: { id: CART, quantity: 2, total: { amount: "84.00",
        currency: "AED" } } });
      expect(seen[0]!.variables).toMatchObject({ country: "AE",
        language: "AR", input: { lines: [{ merchandiseId: VARIANT,
          quantity: 2 }], buyerIdentity: { countryCode: "AE",
          email: "amal@customers.example" } } });
    });
  it("refuses bad lines, email and cart ids before any call",
    async () => {
      const { shop, seen } = await rig(made());
      for (const input of [{ lines: [] },
        { lines: [{ variant: "11", quantity: 1 }] },
        { lines: [{ variant: VARIANT, quantity: 0 }] },
        { lines: [{ variant: VARIANT, quantity: 251 }] },
        { lines: Array(51).fill({ variant: VARIANT }) },
        { lines, email: "not-an-address" }]) {
        expect(await shop.cartCreate(CLIENT, input))
          .toMatchObject({ ok: false, code: "invalid-input" });
      }
      expect(await shop.cartAdd(CLIENT, { cartId: "c1", lines }))
        .toMatchObject({ code: "invalid-input" });
      expect(await shop.cartUpdate(CLIENT, { cartId: CART, lines: [
        { id: "l1", quantity: 1 }] })).toMatchObject({
        code: "invalid-input" });
      expect(await shop.cartRemove(CLIENT, { cartId: CART, lineIds: [] }))
        .toMatchObject({ code: "invalid-input" });
      expect(await shop.cartGet(CLIENT, { cartId: "x" }))
        .toMatchObject({ code: "invalid-input" });
      expect(seen).toHaveLength(0);
    });
  it("passes Shopify's user errors on as a refusal", async () => {
    const { shop } = await rig(made(null as any, [{ code: "INVALID",
      message: "The merchandise is sold out" }]));
    const r = await shop.cartCreate(CLIENT, { lines });
    expect(r).toMatchObject({ ok: false, code: "invalid-input" });
    expect(JSON.stringify(r)).toContain("sold out");
  });
  it("will not pass on a checkout address off the client's store",
    async () => {
      const evil = await rig(made(cartNode({ checkoutUrl:
        "https://phish.example/pay" })));
      expect(await evil.shop.cartCreate(CLIENT, { lines }))
        .toMatchObject({ code: "platform-error" });
      const http = await rig(made(cartNode({ checkoutUrl:
        `http://${SHOP}/c` })));
      expect(await http.shop.cartCreate(CLIENT, { lines }))
        .toMatchObject({ code: "platform-error" });
      const own = await rig(made(cartNode({ checkoutUrl:
        "https://shop.demo-bakery.example/c" })), { store: {
        checkoutHosts: ["shop.demo-bakery.example"] } });
      expect(await own.shop.cartCreate(CLIENT, { lines }))
        .toMatchObject({ ok: true });
    });
  it("adds, updates and removes lines, and reads the cart", async () => {
    const cart = cartNode();
    const { shop, seen } = await rig(({ query }) => data(
      query.includes("cartLinesAdd") ? { cartLinesAdd: { cart,
        userErrors: [] } } : query.includes("cartLinesUpdate")
        ? { cartLinesUpdate: { cart, userErrors: [] } }
        : query.includes("cartLinesRemove")
          ? { cartLinesRemove: { cart, userErrors: [] } } : { cart }));
    expect(await shop.cartAdd(CLIENT, { cartId: CART, lines }))
      .toMatchObject({ ok: true });
    expect(await shop.cartUpdate(CLIENT, { cartId: CART, lines: [{
      id: "gid://shopify/CartLine/l1", quantity: 0 }] }))
      .toMatchObject({ ok: true });
    expect(await shop.cartRemove(CLIENT, { cartId: CART, lineIds: [
      "gid://shopify/CartLine/l1"] })).toMatchObject({ ok: true });
    expect(await shop.cartGet(CLIENT, { cartId: CART }))
      .toMatchObject({ ok: true, cart: { id: CART } });
    expect(seen[0]!.variables).toMatchObject({ cartId: CART });
  });
  it("says a missing cart is not found", async () => {
    const { shop } = await rig(() => data({ cart: null }));
    expect(await shop.cartGet(CLIENT, { cartId: CART }))
      .toMatchObject({ code: "not-found" });
  });
  it("warns when the cart is priced in the wrong currency", async () => {
    const { shop } = await rig(made(cartNode({ cost: {
      subtotalAmount: money("20", "USD"), totalAmount: money("20", "USD"),
      checkoutChargeAmount: money("20", "USD") } })));
    const r: any = await shop.cartCreate(CLIENT, { lines });
    expect(r.warnings[0]).toContain("AED");
  });
  it("redirects only to an address on the client's store", async () => {
    const { shop, seen } = await rig(made());
    expect(await shop.checkoutRedirect(CLIENT, { checkoutUrl:
      `https://${SHOP}/cart/c/x` })).toMatchObject({ ok: true,
      url: `https://${SHOP}/cart/c/x` });
    expect(await shop.checkoutRedirect(CLIENT, { checkoutUrl:
      "https://phish.example/x" })).toMatchObject({ ok: false,
      code: "invalid-input" });
    expect(await shop.checkoutRedirect("other", { checkoutUrl:
      `https://${SHOP}/x` })).toMatchObject({ code: "not-connected" });
    expect(seen).toHaveLength(0);
  });
});
