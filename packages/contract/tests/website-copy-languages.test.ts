// LEDGER 5bf: website text is held by language code. An old record is
// converted once, loses nothing and is never rewritten on disk.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { marketingCopyByLanguage }
  from "../src/marketing-website-copy-languages";

const file = new URL("../../../jobs/mubinflow-ae-site/docs/website-copy"
  + ".json", import.meta.url);
const own = () => JSON.parse(readFileSync(file, "utf8")).body;

describe("an old two-language website copy", () => {
  it("keeps every page's words under its language code", () => {
    const was = own();
    const now = marketingCopyByLanguage(was);
    now.pages.forEach((p, i) => {
      const o = was.pages[i];
      expect(p.text.en).toEqual({ body: o.english,
        seoTitle: o.seo.titleEn, seoDescription: o.seo.descriptionEn });
      expect(p.text.ar).toEqual({ body: o.arabic,
        seoTitle: o.seo.titleAr, seoDescription: o.seo.descriptionAr });
      expect([p.path, p.gloss, p.callsToAction])
        .toEqual([o.path, o.gloss, o.callsToAction]);
      expect("english" in p || "arabic" in p || "seo" in p).toBe(false);
    });
    expect(now.legalChanges?.map((c) => c.language)).toEqual(
      was.legalChanges?.map((c: { language: string }) =>
        c.language === "english" ? "en" : "ar"));
  });
  it("leaves the stored record untouched", () => {
    const was = own();
    marketingCopyByLanguage(was);
    expect(was).toEqual(own());
  });
  it("reads a converted record back unchanged", () => {
    const now = marketingCopyByLanguage(own());
    expect(marketingCopyByLanguage(now)).toEqual(now);
  });
});
