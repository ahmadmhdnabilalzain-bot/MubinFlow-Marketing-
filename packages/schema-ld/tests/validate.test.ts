import { describe, expect, it } from "vitest";
import { validate } from "../src";

const ids = (d: unknown) => validate(d).findings.map((f) => f.id);

describe("validate", () => {
  it("flags a bare local business", () => {
    const r = validate({ "@type": "LocalBusiness", name: "X" });
    expect(r.ok).toBe(false);
    expect(ids({ "@type": "LocalBusiness", name: "X" })).toContain(
      "required.LocalBusiness.address");
    expect(ids({ "@type": "Dentist", name: "X" })).toContain(
      "required.Dentist.address");
  });

  it("asks a product for an offer, review or rating", () => {
    expect(ids({ "@type": "Product", name: "P" })).toContain(
      "required.Product.offers|review|aggregateRating");
    expect(ids({ "@type": "Product", name: "P", review: {} }))
      .not.toContain("required.Product.offers|review|aggregateRating");
  });

  it("checks formats", () => {
    const bad = {
      "@type": "Event", name: "E", startDate: "next week",
      location: { "@type": "Place", address: {
        "@type": "PostalAddress", addressCountry: "XX",
        addressRegion: "Atlantis" } },
    };
    const got = ids(bad);
    expect(got).toContain("format.Event.startDate");
    expect(got).toContain("format.PostalAddress.addressCountry");
    expect(got).toContain("format.PostalAddress.addressRegion");
  });

  it("checks times, currency, price and phone", () => {
    const got = ids({ "@graph": [
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday"],
        opens: "9am", closes: "25:00" },
      { "@type": "Offer", price: "cheap", priceCurrency: "dirham" },
      { "@type": "Organization", name: "O", telephone: "04 000 0000" },
    ] });
    for (const id of ["format.OpeningHoursSpecification.opens",
      "format.OpeningHoursSpecification.closes", "format.Offer.price",
      "format.Offer.priceCurrency", "format.Organization.telephone"]) {
      expect(got).toContain(id);
    }
  });

  it("checks FAQ questions and crumbs", () => {
    expect(ids({ "@type": "FAQPage", mainEntity: [
      { "@type": "Question", name: "Q" }] }))
      .toContain("required.Question.acceptedAnswer");
    const c = validate({ "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home" }] });
    expect(c.ok).toBe(false);
  });

  it("names the path of each finding", () => {
    const r = validate({ "@graph": [{ "@type": "Organization" }] });
    expect(r.findings[0]?.path).toBe("$.@graph[0]");
  });
});
