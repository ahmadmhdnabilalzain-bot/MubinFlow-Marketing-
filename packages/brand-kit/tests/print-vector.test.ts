import { describe, expect, it } from "vitest";
import { PDFArray, PDFDocument, PDFName, PDFNumber } from "pdf-lib";
import { layout } from "../src/lockups";
import { lockupPrintPdf, pagesFor } from "../src/print-vector";
import { pageStreams, vectorCheck } from "../src/print-vector-files";
import { MM } from "../src/print-page";
import { parseIdentity, type Identity } from "../src/types";
import { sidra } from "./brands";

const withInk = (spot: boolean): Identity => parseIdentity({ ...sidra,
  palette: sidra.palette.map((c) => c.id === "green" ?
    { ...c, cmyk: [85, 30, 80, 40], ...(spot ? { spot: "PANTONE 343 C" }
      : {}) } : c) });

const trimOf = async (b: Buffer, i: number) => {
  const p = (await PDFDocument.load(b)).getPage(i);
  const a = p.node.get(PDFName.of("TrimBox")) as PDFArray;
  return a.asArray().map((n) => (n as PDFNumber).asNumber());
};

describe("vector print PDF", () => {
  const id = withInk(true), lk = layout(id, "horizontal");

  it("has one page per version, in order", async () => {
    const v = await lockupPrintPdf(id, lk);
    expect(v.pages.map((p) => p.name)).toEqual(["colour", "colour-spot",
      "one-colour", "black", "reversed"]);
    expect((await PDFDocument.load(v.bytes)).getPageCount()).toBe(5);
  });

  it("trims at the clear space, at the width asked for", async () => {
    const v = await lockupPrintPdf(id, lk, 80);
    const [x0, y0, x1, y1] = (await trimOf(v.bytes, 0)) as
      [number, number, number, number];
    expect(x1 - x0).toBeCloseTo(80 * MM, 2);
    const uw = lk.content.x1 - lk.content.x0 + 2 * lk.clear;
    const uh = lk.content.y1 - lk.content.y0 + 2 * lk.clear;
    expect((y1 - y0) / (x1 - x0)).toBeCloseTo(uh / uw, 4);
  });

  it("uses the identity's CMYK, as operators, not RGB", async () => {
    const v = await lockupPrintPdf(id, lk);
    const s = await pageStreams(v.bytes);
    expect(s[0]).toContain("0.85 0.3 0.8 0.4 k");
    for (const page of s) expect(page).not.toMatch(/ (rg|RG)\n/);
    expect(s[3]).toContain("0 0 0 1 k");          // black
    expect(s[4]).toContain("0 0 0 0 k");          // reversed white
    expect(s[3]).not.toContain("0.85");
  });

  it("names the spot colour in a Separation space", async () => {
    const v = await lockupPrintPdf(id, lk);
    const t = v.bytes.toString("latin1");
    expect(t).toMatch(/\/Separation\s*\/PANTONE#20343#20C/);
    expect(t).toMatch(/\/DeviceCMYK/);
    const s = await pageStreams(v.bytes);
    expect(s[1]).toMatch(/\/Sp1 cs 1 scn/);
    expect(s[0]).not.toMatch(/ cs /);
  });

  it("has no font objects and no output intent", async () => {
    const t = (await lockupPrintPdf(id, lk)).bytes.toString("latin1");
    expect(t).not.toMatch(/\/Type\s*\/Font|\/FontFile|\/BaseFont/);
    expect(t).not.toMatch(/\/OutputIntents|GTS_PDFX/);
    const doc = await PDFDocument.load(
      (await lockupPrintPdf(id, lk)).bytes);
    expect(doc.getKeywords()).toMatch(/not PDF\/X/);
  });

  it("states a conversion when the identity gives no CMYK", async () => {
    const plain = sidra, l = layout(plain, "mark");
    const v = await lockupPrintPdf(plain, l);
    expect(v.converted).toEqual(expect.arrayContaining(["green", "gold"]));
    const doc = await PDFDocument.load(v.bytes);
    expect(doc.getSubject()).toMatch(/converted from sRGB, no profile/);
    expect(v.pages.some((p) => p.spot)).toBe(false);
  });

  it("says nothing converted when every colour has CMYK", async () => {
    const all = parseIdentity({ ...sidra, palette: sidra.palette.map(
      (c) => ({ ...c, cmyk: [10, 20, 30, 40] })) });
    const v = await lockupPrintPdf(all, layout(all, "mark"));
    expect(v.converted).toEqual([]);
  });

  it("refuses a width under the minimum print size", async () => {
    await expect(lockupPrintPdf(id, lk, 5)).rejects.toThrow(/minimum/);
  });

  it("passes its own check, and the check catches a font", async () => {
    const v = await lockupPrintPdf(id, lk);
    expect((await vectorCheck("a.pdf", v)).ok).toBe(true);
    const bad = { ...v, bytes: Buffer.concat([v.bytes,
      Buffer.from("\n% /Type /Font\n")]) };
    expect((await vectorCheck("a.pdf", bad)).ok).toBe(false);
  });

  it("pagesFor lists no spot pages without spot names", () => {
    const names = pagesFor(sidra, layout(sidra, "mark")).map((p) => p.name);
    expect(names).toEqual(["colour", "one-colour", "black", "reversed"]);
  });
});
