import { describe, expect, it } from "vitest";
import {
  article, breadcrumbs, event, faqPage, graph, localBusiness,
  organization, product, toScript, validate,
} from "../src";
import { CAFE } from "./fixtures";

describe("builders", () => {
  it("builds an English local business with a UAE address", () => {
    const b = localBusiness(CAFE);
    expect(b["@type"]).toBe("Restaurant");
    expect(b.name).toBe("Sample Cafe");
    const a = b.address as Record<string, unknown>;
    expect(a["addressCountry"]).toBe("AE");
    expect(a["addressRegion"]).toBe("Dubai");
    expect(a["addressLocality"]).toBe("Business Bay");
    const h = b.openingHoursSpecification as unknown[];
    expect(h).toHaveLength(2);
    expect(validate(b).ok).toBe(true);
  });

  it("builds the Arabic page", () => {
    const b = localBusiness({ ...CAFE, lang: "ar" });
    expect(b.name).toBe("مقهى العينة");
    const a = b.address as Record<string, unknown>;
    expect(a["streetAddress"]).toBe("شارع المثال ١");
    expect(a["addressRegion"]).toBe("Dubai");
  });

  it("tags both languages when asked", () => {
    const o = organization({ name: CAFE.name, url: CAFE.url, lang: "both" });
    expect(o.name).toEqual([
      { "@language": "en", "@value": "Sample Cafe" },
      { "@language": "ar", "@value": "مقهى العينة" },
    ]);
  });

  it("builds a product with an AED offer", () => {
    const p = product({
      name: "Sample Oud", image: ["https://shop.example/a.jpg"],
      offers: { price: 250, availability: "InStock" },
    });
    const o = p.offers as Record<string, unknown>;
    expect(o["priceCurrency"]).toBe("AED");
    expect(o["price"]).toBe("250");
    expect(o["availability"]).toBe("https://schema.org/InStock");
    expect(validate(p).ok).toBe(true);
  });

  it("builds FAQ, article, event and crumbs that validate", () => {
    const faq = faqPage({ items: [{ q: "Open Friday?", a: "Yes." }] });
    const art = article({
      headline: "Hello", datePublished: "2026-01-02", author: "A Writer",
      image: ["https://x.example/i.jpg"], dateModified: "2026-01-03",
    });
    const ev = event({
      name: "Tasting", startDate: "2026-03-01T18:00:00+04:00",
      venue: "Sample Cafe", address: CAFE.address,
    });
    const bc = breadcrumbs([
      { name: "Home", url: "https://x.example/" }, { name: "Menu" },
    ]);
    for (const d of [faq, art, ev, bc]) {
      expect(validate(d).findings.filter((f) => f.level !== "recommended"))
        .toEqual([]);
    }
  });

  it("joins nodes in one graph and escapes the script", () => {
    const g = graph(organization({ name: "A", url: "https://a.example" }),
      breadcrumbs([{ name: "Home", url: "https://a.example/" },
        { name: "</script>" }]));
    expect(g["@graph"]).toHaveLength(2);
    expect(JSON.stringify(g["@graph"])).not.toContain("@context");
    const s = toScript(g);
    expect(s.match(/<\/script>/g)).toHaveLength(1);
    expect(s).toContain("\\u003c/script>");
  });
});
