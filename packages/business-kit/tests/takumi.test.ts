import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { identity, rawSheet } from "./fixtures";
import { parseSheet } from "../src/types";
import { viewOf } from "../src/gate";
import { bilingualProfile } from "../src/takumi-profile";
import { cardPdf, cardPng } from "../src/takumi-cards";
import { withBleedAndMarks, BLEED_MM, SLUG_MM } from "../src/takumi-print";
import { MM } from "../src/page";

const about = "نبني ونجهّز المنازل والمحلات والمكاتب في الإمارات، من أول " +
  "رسم حتى التسليم. نعمل مع ملّاك المباني والمستثمرين والمقاولين، " +
  "ونلتزم بالمواعيد والمواصفات المتفق عليها في كل مشروع صغيراً كان " +
  "أو كبيراً، ونتابع الصيانة بعد التسليم.";
const raw = structuredClone(rawSheet) as typeof rawSheet;
raw.about.ar = about;
const sheet = parseSheet(raw);
const en = viewOf(sheet, "en"), ar = viewOf(sheet, "ar");

describe("takumi profile", () => {
  it("renders a two page bilingual A4 PDF", async () => {
    const p = await bilingualProfile(identity, en, ar, "2026-12-11");
    expect(p.pages).toBe(2);
    const doc = await PDFDocument.load(p.pdf);
    const { width, height } = doc.getPage(1).getSize();
    expect(width).toBeCloseTo(210 * MM, 0);
    expect(height).toBeCloseTo(297 * MM, 0);
  }, 60000);
  it("justifies the Arabic paragraph with kashida", async () => {
    const p = await bilingualProfile(identity, en, ar, "2026-12-11");
    expect(p.justified.lines).toBeGreaterThan(1);
    expect(p.justified.bars).toBeGreaterThan(0);
    expect(p.justified.short).toBe(0);
  }, 60000);
});

describe("takumi cards and print", () => {
  it("renders a card face to PDF and PNG", async () => {
    const png = await cardPng(identity, ar, 0, 2);
    expect(png.subarray(1, 4).toString()).toBe("PNG");
    const pdf = await PDFDocument.load(await cardPdf(identity, ar, 0));
    expect(pdf.getPageCount()).toBe(1);
  }, 60000);
  it("adds bleed and crop marks around the trim", async () => {
    const art = await cardPdf(identity, en, 0);
    const out = await PDFDocument.load(
      await withBleedAndMarks(art, "#F6F2E9"));
    const [w] = [(await PDFDocument.load(art)).getPage(0).getWidth()];
    expect(out.getPage(0).getWidth())
      .toBeCloseTo(w + 2 * SLUG_MM * MM, 1);
    expect(BLEED_MM).toBe(3);
  }, 60000);
});
