// LEDGER 5bf: the kit is made in the languages the client chose, from
// the data sheet, and no other. One language gets its own card: one
// face set in that language, never a two-language card with a hole.
import { describe, expect, it } from "vitest";
import { buildBusinessKit, cardRecords, surfaceRecords }
  from "../src/index";
import { parseSheet } from "../src/types";
import { identity, rawSheet } from "./fixtures";

const AR = /[\u0600-\u06FF]/;
/** The sheet with only the words of one language, as a client gives. */
function only(lang: "en" | "ar") {
  const strip = (v: any): any => Array.isArray(v) ? v.map(strip)
    : v && typeof v === "object" ? Object.fromEntries(Object.entries(v)
      .filter(([k]) => !["en", "ar"].includes(k) || k === lang)
      .map(([k, x]) => [k, strip(x)])) : v;
  return { ...strip(rawSheet), languages: [lang] } as typeof rawSheet;
}

describe.each(["en", "ar"] as const)("a kit in %s only", (lang) => {
  const other = lang === "en" ? "ar" : "en";
  it("makes one card face and files of that language only", async () => {
    const k = await buildBusinessKit({ identity, sheet: only(lang) });
    const paths = k.files.map((f) => f.path);
    expect(paths.filter((p) => p.startsWith("print/card")))
      .toEqual([`print/card-1-${lang}.pdf`,
        ...(paths.includes(`print/card-1-${lang}-cmyk-pdfx3.pdf`)
          ? [`print/card-1-${lang}-cmyk-pdfx3.pdf`] : []),
        ...paths.filter((p) => /^print\/card-[2-9]/.test(p))]);
    expect(paths.some((p) => new RegExp(`[-/]${other}\\.`).test(p)))
      .toBe(false);
    expect(k.checks.length).toBeGreaterThan(0);
    expect(k.checks.every((c) => c.ok)).toBe(true);
    const sig = k.files.find((f) => f.path.endsWith("signature-1.html"))!;
    expect(AR.test(sig.bytes.toString())).toBe(lang === "ar");
    const vc = k.files.find((f) => f.path === "vcard/1.vcf")!.bytes
      .toString();
    expect(vc).toContain(`LANGUAGE=${lang}`);
    expect(vc).not.toContain(`LANGUAGE=${other}`);
  }, 120_000);
  it("gives the gates one card face, page and signature", () => {
    const s = parseSheet(only(lang));
    const cards = cardRecords(identity, s);
    expect(cards[0]!.front.lang).toBe(lang);
    expect(cards[0]!.back).toBeUndefined();
    expect(surfaceRecords(identity, s).digital[0]!.map((r) => r.lang))
      .toEqual([lang]);
  });
});

describe("no language answer", () => {
  it("makes nothing and says why", async () => {
    const s = { ...rawSheet } as any;
    delete s.languages;
    await expect(buildBusinessKit({ identity, sheet: s }))
      .rejects.toThrow(/languages/);
  }, 60_000);
});
