import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  addToCart, emptyCart, money, renderCart, renderCheckout, renderProduct,
} from "../src";
import { fresh } from "./kit";
import { clientGroupShown, clientLine, filedArabic }
  from "../../../org/client-arabic/lines";

describe("pages", () => {
  const f = fresh();
  const p = f.catalog.products.get("dates-ajwa")!;
  it("an empty cart says so in both languages, with no total", () => {
    for (const lang of ["en", "ar"] as const) {
      const page = renderCart(emptyCart(), f.catalog, lang);
      expect(page).toContain(`<p>${clientLine("site-empty.cartNone")[lang]}`
        + "</p>");
      expect(page).not.toContain("<ul>");
      expect(page).not.toContain("0.00");
    }
    expect(filedArabic("site-empty.cartNone")).toMatch(/[\u0600-\u06FF]/);
  });
  it("runs Arabic right to left once gated, English left to right", () => {
    const shown = clientGroupShown("site-shop.add");
    const cart = addToCart(emptyCart(), f.catalog, p.id, 1);
    if (!cart.ok) throw new Error("setup");
    const page = (l: "en" | "ar") => [renderProduct(p, l),
      renderCart(cart.value, f.catalog, l),
      renderCheckout(f.policy, 9000, l)];
    for (const h of page("ar")) {
      expect(h).toContain(shown ? '<html lang="ar" dir="rtl">'
        : '<html lang="en" dir="ltr">');
    }
    for (const h of page("en")) {
      expect(h).toContain('<html lang="en" dir="ltr">');
    }
    expect(renderProduct(p, "ar")).toContain(p.name.ar);
  });
  it("marks the client's own Arabic when the page words are English", () => {
    if (clientGroupShown("site-shop.add")) return;
    expect(renderProduct(p, "ar")).toContain(
      `<span lang="ar" dir="rtl">${p.name.ar}</span>`);
  });
  it("shows the client's own amount", () => {
    expect(money(4500, "en")).toBe("AED 45.00");
    expect(money(4505, "ar")).toBe(clientGroupShown("site-shop.aed")
      ? `45.05 ${clientLine("site-shop.aed").ar}` : "AED 45.05");
    expect(renderProduct(p, "en")).toContain("AED 45.00");
  });
  it("totals a cart without adding anything", () => {
    const c = addToCart(emptyCart(), f.catalog, "dates-ajwa", 2);
    if (!c.ok) throw new Error(c.reason);
    expect(renderCart(c.value, f.catalog, "en")).toContain("AED 90.00");
  });
  it("has no card field and shows the client's refund rule", () => {
    for (const lang of ["en", "ar"] as const) {
      const html = renderCheckout(f.policy, 9000, lang);
      expect(html).not.toMatch(/card|cvv|cvc|expiry/i);
      expect(html).toContain(f.policy.refund.text[lang]);
      expect(html).not.toContain("fujairah");
    }
  });
  it("escapes what a client typed", () => {
    const evil = { ...p, name: { en: "<b>x</b>", ar: "س" } };
    expect(renderProduct(evil, "en")).not.toContain("<b>x</b>");
  });
});

describe("the source holds no price or card store", () => {
  const dir = join(__dirname, "..", "src");
  const code = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
  const src = readdirSync(dir)
    .map((n) => code(readFileSync(join(dir, n), "utf8")));
  it("makes no price of its own", () => {
    const all = src.join("\n");
    expect(all).not.toMatch(/(?:price|fils)\w*\s*[:=]\s*\d/i);
    expect(all).not.toMatch(/discount|coupon|markup|default_?price/i);
  });
  it("names no currency but AED and no other country", () => {
    const all = src.join("\n");
    expect(all).not.toMatch(/\b(USD|EUR|GBP|SAR|INR|PKR)\b/);
    expect(all).not.toMatch(/stripe|paypal|checkout\.com/i);
  });
});

describe("until the gate passes", () => {
  it("the client reads the English where Arabic is not yet gated", () => {
    const l = clientLine("site-shop.aed");
    const shown = clientGroupShown("site-shop.aed");
    expect(l.ar).toBe(shown ? filedArabic("site-shop.aed") : l.en);
  });
});
