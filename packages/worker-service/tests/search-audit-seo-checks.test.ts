// The search order's audit steps reach the conversion, other-engine and
// store checks (parity-seo-checks): each step gives back its own section.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { siteAuditPort } from "../src/search-adapters";
import { seoSite, type Site } from "../../site-audit/tests/seo-pages";

let site: Site;
const port = siteAuditPort({ gapMs: 0, allowLocal: true, maxChecks: 5,
  out: "/tmp/search-audit-seo-checks" });
beforeAll(async () => { site = await seoSite("bare"); });
afterAll(async () => { await site.close(); });

describe("the audit steps of the search order", () => {
  it("give the conversion and store findings in the on-page step", async () => {
    const ids = (await port("audit-onpage", site.url)).map((f) => f.id);
    for (const id of ["cro-cta-below-fold", "cro-form-long",
      "cro-no-trust-marks", "store-no-product-schema",
      "store-offer-incomplete", "store-currency-not-aed",
      "store-price-mismatch"]) expect(ids, id).toContain(id);
  });
  it("give the other-engine findings in the technical step", async () => {
    const ids = (await port("audit-technical", site.url)).map((f) => f.id);
    for (const id of ["engine-raw-html-thin", "engine-bing-tag-missing",
      "engine-video-no-markup"]) expect(ids, id).toContain(id);
    expect(ids).not.toContain("cro-form-long");
  });
});
