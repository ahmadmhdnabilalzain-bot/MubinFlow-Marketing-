// A catalogue read only in part says so, and a price in Arabic digits
// is a price.
import { describe, expect, it } from "vitest";
import { priceOf } from "../src/availability";
import { readShopify } from "../src/shopify";
import { readWoo } from "../src/woo";
import type { Fetcher } from "../src/types";

const enc = (v: unknown) => JSON.stringify(v);
const fetcher = (first: string): Fetcher => ({
  get: async (url: string) => (url.includes("page=1")
    ? { status: 200, text: first, body: first }
    : { status: 500, text: "", body: "" }) }) as never;

describe("a read cut short", () => {
  it("is partial for Shopify", async () => {
    const c = await readShopify(fetcher(enc({ products: [
      { title: "Cot", handle: "cot", variants: [] }] })), "https://x.ae");
    expect(c?.capped).toBe(true);
  });
  it("is partial for WooCommerce", async () => {
    const c = await readWoo(fetcher(enc([{ name: "Cot" }])),
      "https://x.ae");
    expect(c?.capped).toBe(true);
  });
});

describe("an Arabic price", () => {
  it("is read", () => {
    expect(priceOf("١٬٢٩٩٫٥٠ د.إ")).toBe(1299.5);
    expect(priceOf("۱۲۰ AED")).toBe(120);
  });
});
