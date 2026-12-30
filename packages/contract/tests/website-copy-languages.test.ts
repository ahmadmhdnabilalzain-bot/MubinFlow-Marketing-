// LEDGER 5bf: website text is held by language code. An old record is
// converted once, loses nothing and is never rewritten on disk.
import { LIVE } from "../../../tools/lib/website-order.mjs";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { marketingCopyByLanguage }
  from "../src/marketing-website-copy-languages";
import { MarketingStoredDocument }
  from "../src/marketing-product-stored";

const file = new URL(`../../../${LIVE}/docs/website-copy`
  + ".json", import.meta.url);
const own = () => JSON.parse(readFileSync(file, "utf8")).body;

/** The page rows and legal changes a converted copy holds. */
type Words = { body: string; seoTitle: string; seoDescription: string };
type Converted = { pages: { path: string; gloss: unknown;
  callsToAction: unknown; text: { en: Words; ar: Words } }[];
  legalChanges?: { language: string }[] };

describe("an old two-language website copy", () => {
  it("keeps every page's words under its language code", () => {
    const was = own();
    const now = marketingCopyByLanguage(was) as Converted;
    expect(now.pages).toHaveLength(was.pages.length);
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

describe("an old record at the store's check (5bf)", () => {
  const stored = () => {
    const doc = JSON.parse(readFileSync(file, "utf8"));
    return { client: doc.envelope.client, envelope: doc.envelope,
      body: doc.body };
  };

  it("passes, and is kept as it was filed", () => {
    const record = stored();
    const r = MarketingStoredDocument.safeParse(record);
    expect(r.error?.issues ?? []).toEqual([]);
    expect(r.data?.body).toEqual(record.body);
  });

  it("is refused, never thrown, when a page has no search lines", () => {
    const record = stored();
    delete record.body.pages[0].seo;
    expect(MarketingStoredDocument.safeParse(record).success).toBe(false);
  });
});
