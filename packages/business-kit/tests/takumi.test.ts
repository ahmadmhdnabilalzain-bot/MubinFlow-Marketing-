import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { identity, rawSheet } from "./fixtures";
import { parseSheet } from "../src/types";
import { viewOf } from "../src/gate";
import { cardPdf, cardPng } from "../src/takumi-cards";
import { withBleedAndMarks, BLEED_MM, SLUG_MM } from "../src/takumi-print";
import { MM } from "../src/page";

const sheet = parseSheet(rawSheet);
const en = viewOf(sheet, "en"), ar = viewOf(sheet, "ar");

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
