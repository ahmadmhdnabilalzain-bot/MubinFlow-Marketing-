import { afterAll, describe, expect, it } from "vitest";
import { forgetRobots } from "@payroll/marketing-web-read";
import { profileMarkdown, readShop, type BrandReader } from "../src";
import { availabilityOf } from "../src/availability";
import { crawlShop, plainShop } from "./plain";
import { shopifyShop, wooShop, type Shop } from "./shops";

const live = { allowLocal: true, gapMs: 0,
  now: () => new Date("2026-12-11T10:00:00Z") };
const closers: Shop[] = [];
afterAll(() => closers.forEach((s) => s.close()));
const up = async (f: () => Promise<Shop>) => {
  const s = await f(); closers.push(s); forgetRobots(); return s;
};

const palette = (hexes: string[]) => ({ colours: hexes.map((hex, i) => ({
  hex, share: 0.4 - i * 0.1 })), accent: hexes[0] ?? null,
headingFont: "Fraunces", bodyFont: "Inter" });
const brand: BrandReader = { async read(u) {
  const odd = u.endsWith("cot") ? "#ff0000" : u.endsWith("table")
    ? "#0000ff" : "#00ff00";
  return palette(["#f4efe6", "#2f4858", odd]);
} };

describe("a Shopify-like shop", () => {
  it("reads every page of products.json", async () => {
    const s = await up(shopifyShop);
    const p = await readShop(s.base, { ...live, brand });
    expect(p.method).toBe("shopify-json");
    expect(p.counts.total).toBe(3);
    expect(s.hits.some((h) => h.includes("page=3"))).toBe(true);
  });

  it("records sale price, stock, variants, missing price", async () => {
    const s = await up(shopifyShop);
    const p = await readShop(s.base, { ...live });
    const cot = p.products.find((x) => x.name === "Haven Oak Cot")!;
    expect([cot.price, cot.salePrice]).toEqual([1199, 899]);
    expect(cot.availability).toBe("in-stock");
    expect(cot.variants.map((v) => [v.name, v.availability])).toEqual(
      [["White", "in-stock"], ["Natural", "out-of-stock"]]);
    expect(cot.currency).toBe("AED");
    expect(cot.sources.price).toBe("shopify-json");
    const table = p.products.find((x) => x.name === "Cloud Changing Table");
    expect(table?.availability).toBe("out-of-stock");
    const gift = p.products.find((x) => x.name === "Gift Card")!;
    expect(gift.price).toBeNull();
    expect(p.counts).toMatchObject({ inStock: 2, outOfStock: 1,
      noPrice: 1, onSale: 1 });
  });

  it("finds offers, channels and repeating colours", async () => {
    const s = await up(shopifyShop);
    const p = await readShop(s.base, { ...live, brand });
    const kinds = p.offers.map((o) => o.kind);
    expect(kinds).toEqual(expect.arrayContaining(["free-delivery",
      "coupon", "banner", "sale-price"]));
    expect(p.offers.find((o) => o.kind === "coupon")?.text)
      .toContain("NEST10");
    expect(p.offers.every((o) => o.page.startsWith("http"))).toBe(true);
    const nets = p.social.map((x) => x.network).sort();
    expect(nets).toEqual(["facebook", "instagram", "tiktok", "whatsapp",
      "x", "youtube"]);
    expect(p.social.some((x) => x.url.includes("sharer"))).toBe(false);
    expect(p.social.find((x) => x.network === "youtube")?.from)
      .toBe("json-ld");
    const hex = p.brand.colours.map((c) => c.hex);
    expect(hex).toEqual(["#f4efe6", "#2f4858"]);
    expect(p.brand.headingFont).toBe("Fraunces");
  });

  it("writes a dated markdown profile with sources", async () => {
    const s = await up(shopifyShop);
    const p = await readShop(s.base, { ...live, brand });
    const md = profileMarkdown(p);
    expect(md).toContain("Read on 2026-12-11");
    expect(md).toContain("| Cots | 1 |");
    expect(md).toContain("shopify-json");
    expect(md).toContain("## Price bands (AED)");
    expect(md.split("\n").length).toBeGreaterThan(20);
  });
});

describe("a WooCommerce-like shop", () => {
  it("reads the Store API to the end", async () => {
    const s = await up(wooShop);
    const p = await readShop(s.base, { ...live });
    expect(p.method).toBe("woocommerce-api");
    expect(p.counts.total).toBe(3);
    const bed = p.products.find((x) => x.name === "Willow Toddler Bed")!;
    expect([bed.price, bed.salePrice, bed.currency])
      .toEqual([1299, 999, "AED"]);
    expect(bed.variants.map((v) => v.name)).toEqual(["Small", "Large"]);
    expect(p.products.find((x) => x.name === "Pebble Rocker")
      ?.availability).toBe("out-of-stock");
    expect(p.products.find((x) => x.name === "Moon Crib")?.availability)
      .toBe("pre-order");
    expect(p.categories.map((c) => c.name).sort()).toEqual(["Beds",
      "Cribs", "Nursery Furniture"]);
  });
});

describe("a plain HTML shop", () => {
  it("reads sitemap products, every source, and obeys robots", async () => {
    const s = await up(plainShop);
    const p = await readShop(s.base, { ...live });
    expect(p.method).toBe("sitemap");
    expect(s.hits).not.toContain("/product/hidden");
    expect(p.counts.total).toBe(4);
    const by = (n: string) => p.products.find((x) => x.url.endsWith(n))!;
    const oak = by("oak-cot");
    expect([oak.price, oak.salePrice, oak.category])
      .toEqual([900, 720, "Cots"]);
    expect(oak.sources).toMatchObject({ price: "json-ld",
      salePrice: "json-ld", availability: "json-ld" });
    const pine = by("pine-table");
    expect(pine.availability).toBe("out-of-stock");
    expect(pine.sources.price).toBe("microdata");
    const lamp = by("lamp");
    expect([lamp.price, lamp.availability, lamp.sources.price])
      .toEqual([300, "pre-order", "open-graph"]);
    const mystery = by("mystery");
    expect(mystery.price).toBeNull();
    expect(mystery.availability).toBe("out-of-stock");
    expect(mystery.sources.availability).toBe("page-text");
    expect(p.counts.noPrice).toBe(1);
  });
});

describe("a shop with no sitemap", () => {
  it("crawls its own host and skips links that act", async () => {
    const s = await up(crawlShop);
    const p = await readShop(s.base, { ...live });
    expect(p.method).toBe("crawl");
    expect(p.counts.total).toBe(4);
    expect(p.capped).toBe(false);
    expect(s.hits).not.toContain("/logout");
    expect(s.hits).not.toContain("/cart");
  });

  it("says so when the page limit stops the read", async () => {
    const s = await up(crawlShop);
    const p = await readShop(s.base, { ...live, pageLimit: 3 });
    expect(p.capped).toBe(true);
    expect(p.notes.join(" ")).toMatch(/safety cap of 3 pages/);
    expect(p.counts.total).toBeLessThan(4);
  });
});

describe("words for stock", () => {
  it("maps shop wording to three states", () => {
    expect(availabilityOf("https://schema.org/InStock")).toBe("in-stock");
    expect(availabilityOf("SoldOut")).toBe("out-of-stock");
    expect(availabilityOf("out of stock")).toBe("out-of-stock");
    expect(availabilityOf("https://schema.org/PreOrder"))
      .toBe("pre-order");
    expect(availabilityOf("")).toBe("unknown");
    expect(availabilityOf(undefined)).toBe("unknown");
  });
});
