import { describe, expect, it } from "vitest";
import {
  addToCart, emptyCart, loadCatalog, setQty, subtotalFils,
} from "../src";
import { rows } from "./kit";

describe("prices come from the client (4ro)", () => {
  it("keeps every price as the client stated it", () => {
    const c = loadCatalog(rows);
    expect(c.rejected).toEqual([]);
    expect(c.products.get("dates-ajwa")?.price).toEqual({
      fils: 4500, statedBy: "client", statedAt: "2026-12-01" });
  });
  it("refuses a row with no price, and never fills one in", () => {
    const c = loadCatalog([{ id: "x", name: { en: "X", ar: "س" },
      statedBy: "client", statedAt: "2026-12-01", stock: 1 }]);
    expect(c.products.size).toBe(0);
    expect(c.rejected[0]?.code).toBe("price-missing");
  });
  it("refuses a price that is zero, negative or fractional", () => {
    for (const priceFils of [0, -5, 10.5]) {
      const c = loadCatalog([{ id: "x", name: { en: "X", ar: "س" },
        priceFils, statedBy: "client", statedAt: "2026-12-01" }]);
      expect(c.products.size).toBe(0);
    }
  });
  it("refuses a price that is not stated by the client", () => {
    const c = loadCatalog([{ id: "x", name: { en: "X", ar: "س" },
      priceFils: 500, statedBy: "agent", statedAt: "2026-12-01" }]);
    expect(c.rejected[0]?.code).toBe("price-not-client");
  });
  it("refuses an undated price and a missing Arabic name", () => {
    const a = loadCatalog([{ id: "x", name: { en: "X", ar: "س" },
      priceFils: 500, statedBy: "client" }]);
    expect(a.rejected[0]?.code).toBe("price-undated");
    const b = loadCatalog([{ id: "y", name: { en: "Y" },
      priceFils: 500, statedBy: "client", statedAt: "2026-12-01" }]);
    expect(b.rejected[0]?.code).toBe("row-name");
  });
  it("lists a duplicate id once", () => {
    const c = loadCatalog([...rows, rows[0]!]);
    expect(c.rejected[0]?.code).toBe("row-duplicate");
  });
});

describe("cart", () => {
  const catalog = loadCatalog(rows);
  it("adds, sets and removes lines; the subtotal is the client's sum", () => {
    let cart = emptyCart();
    const a = addToCart(cart, catalog, "dates-ajwa", 2);
    if (!a.ok) throw new Error(a.reason);
    const b = addToCart(a.value, catalog, "coffee-set");
    if (!b.ok) throw new Error(b.reason);
    cart = b.value;
    expect(subtotalFils(cart, catalog)).toBe(2 * 4500 + 12000);
    const gone = setQty(cart, catalog, "coffee-set", 0);
    expect(gone.ok && gone.value.lines.length).toBe(1);
  });
  it("never goes past stock and refuses unknown products", () => {
    const over = setQty(emptyCart(), catalog, "coffee-set", 4);
    expect(!over.ok && over.code).toBe("no-stock");
    const none = setQty(emptyCart(), catalog, "ghost", 1);
    expect(!none.ok && none.code).toBe("no-product");
    const bad = setQty(emptyCart(), catalog, "dates-ajwa", 1.5);
    expect(!bad.ok && bad.code).toBe("bad-qty");
  });
});
