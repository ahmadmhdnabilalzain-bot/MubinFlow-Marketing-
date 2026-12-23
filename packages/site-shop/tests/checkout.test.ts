import { describe, expect, it } from "vitest";
import {
  addToCart, buyerFromForm, emptyCart, inStock, placeOrder, policyReady,
  looksLikeCardNumber,
} from "../src";
import { NOW, buyerForm, fresh, policy } from "./kit";

function cartOf(f = fresh()) {
  const r = addToCart(emptyCart(), f.catalog, "dates-ajwa", 2);
  if (!r.ok) throw new Error(r.reason);
  return r.value;
}

describe("UAE only (4fq)", () => {
  it("reads a UAE mobile, with spaces or Arabic digits", () => {
    const a = buyerFromForm(buyerForm());
    expect(a.ok && a.value.phone).toBe("+971501234567");
    const b = buyerFromForm(buyerForm({ phone: "+٩٧١٥٠١٢٣٤٥٦٧" }));
    expect(b.ok && b.value.phone).toBe("+971501234567");
  });
  it("refuses another country's mobile and any other emirate name", () => {
    const uk = buyerFromForm(buyerForm({ phone: "+44 7700 900123" }));
    expect(!uk.ok && uk.code).toBe("bad-phone");
    const ksa = buyerFromForm(buyerForm({ emirate: "riyadh" }));
    expect(!ksa.ok && ksa.code).toBe("bad-emirate");
  });
  it("sells in AED fils only: no currency field exists", async () => {
    const f = fresh();
    const o = await placeOrder({ id: "o1", cart: cartOf(f),
      catalog: f.catalog, store: f.store,
      policy: f.policy, buyer: ok(buyerFromForm(buyerForm())), now: NOW });
    expect(o.ok && o.value.totalFils).toBe(2 * 4500 + 1500);
    expect(JSON.stringify(o)).not.toMatch(/USD|SAR|EUR|GBP/);
  });
});

function ok<T>(r: { ok: true; value: T } | { ok: false; reason: string }) {
  if (!r.ok) throw new Error(r.reason);
  return r.value;
}

describe("the client sets the rules before checkout opens", () => {
  it("refuses an emirate the client does not deliver to", () => {
    const f = fresh();
    const r = policyReady(f.policy, "fujairah");
    expect(!r.ok && r.code).toBe("no-delivery");
  });
  it("refuses with no refund rule from the client", () => {
    const bad = policy({ refund: { text: { en: "", ar: "" }, windowDays: 7,
      excluded: [], statedBy: "client" } });
    const r = policyReady(bad, "dubai");
    expect(!r.ok && r.code).toBe("no-refund-rule");
  });
  it("takes the delivery fee from the client's own list", async () => {
    const f = fresh();
    const buyer = ok(buyerFromForm(buyerForm({ emirate: "sharjah" })));
    const o = ok(await placeOrder({ id: "o2", cart: cartOf(f),
      catalog: f.catalog, store: f.store, policy: f.policy, buyer, now: NOW }));
    expect(o.deliveryFils).toBe(2000);
  });
  it("takes the stock and refuses an empty cart", async () => {
    const f = fresh();
    const buyer = ok(buyerFromForm(buyerForm()));
    ok(await placeOrder({ id: "o3", cart: cartOf(f), catalog: f.catalog,
      store: f.store,
      policy: f.policy, buyer, now: NOW }));
    expect((await inStock(f.store, f.catalog))
      .products.get("dates-ajwa")?.stock).toBe(8);
    const e = await placeOrder({ id: "o4", cart: emptyCart(),
      catalog: f.catalog, store: f.store, policy: f.policy, buyer, now: NOW });
    expect(!e.ok && e.code).toBe("empty-cart");
  });
});

describe("no card data is accepted", () => {
  it("refuses a card number typed into any field", () => {
    for (const k of ["address", "name", "email"]) {
      const r = buyerFromForm(buyerForm({ [k]: "4242 4242 4242 4242" }));
      expect(!r.ok && r.code).toBe("card-data");
    }
  });
  it("refuses Arabic-digit card numbers and card-named fields", () => {
    const ar = buyerFromForm(buyerForm({ address: "٤٢٤٢ ٤٢٤٢ ٤٢٤٢ ٤٢٤٢" }));
    expect(!ar.ok && ar.code).toBe("card-data");
    const cvv = buyerFromForm(buyerForm({ cvv: "123" }));
    expect(!cvv.ok && cvv.code).toBe("card-data");
  });
  it("lets a phone, a plot number and a company field through", () => {
    expect(looksLikeCardNumber("+971501234567")).toBe(false);
    expect(looksLikeCardNumber("Plot 1234567")).toBe(false);
    const r = buyerFromForm(buyerForm({ company: "Sample Trading" }));
    expect(r.ok).toBe(true);
  });
});
