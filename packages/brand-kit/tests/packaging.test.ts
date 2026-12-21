import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { buildKitFull, parseIdentity } from "../src";
import { svgClean } from "../src/checks";
import { layout } from "../src/lockups";
import { BLEED, FLAP, flatSvg, labelFlat, packagingSvgCheck, sleeveFlat,
  slug } from "../src/packaging";
import { flatPdf, packagingFiles, packagingPreflight }
  from "../src/packaging-pdf";
import { MM } from "../src/print-page";
import { sidra } from "./brands";

const id = parseIdentity(sidra);
const carton = { w: 62, d: 56, h: 97 };
const byPath = <T extends { path: string }>(m: T[], p: string): T =>
  m.find((x) => x.path.endsWith(p))!;

async function trim(pdf: Buffer) {
  const pg = (await PDFDocument.load(pdf)).getPage(0);
  const t = pg.getTrimBox(), b = pg.getBleedBox();
  return { w: t.width / MM, h: t.height / MM,
    bw: (b.width - t.width) / MM / 2, bh: (b.height - t.height) / MM / 2 };
}

describe("carton sleeve dieline", () => {
  const fl = sleeveFlat(id, carton);
  it("measures the stated carton: flap, front, side, back, side", async () => {
    const xs = fl.folds.map((s) => s.x0);
    expect(xs.map((x, i) => (xs[i + 1] ?? fl.trimW) - x)).toEqual(
      [carton.w, carton.d, carton.w, carton.d]);
    expect(xs[0]).toBe(FLAP);
    expect(fl.trimW).toBe(FLAP + 2 * (carton.w + carton.d));
    expect(fl.trimH).toBe(carton.h);
    const t = await trim(await flatPdf(id, fl));
    expect(t.w).toBeCloseTo(fl.trimW, 2);
    expect(t.h).toBeCloseTo(carton.h, 2);
  });
  it("has a 3 mm bleed in the PDF and in the SVG", async () => {
    const t = await trim(await flatPdf(id, fl));
    expect(t.bw).toBeCloseTo(BLEED, 2);
    expect(t.bh).toBeCloseTo(BLEED, 2);
    const svg = flatSvg(id, fl);
    const r = /id="bleed-area"[^>]*x="([\d.]+)"[^>]*width="([\d.]+)"/
      .exec(svg)!;
    expect(Number(r[1])).toBe(slug() - BLEED);
    expect(Number(r[2])).toBe(fl.trimW + 2 * BLEED);
    expect(BLEED).toBe(3);
  });
  it("draws one solid cut and four dashed folds, apart from art", () => {
    const svg = flatSvg(id, fl);
    expect(svg.match(/id="cut"/g)).toHaveLength(1);
    expect(svg.match(/stroke-dasharray/g)).toHaveLength(1);
    expect(/id="fold"[^>]*d="([^"]+)"/.exec(svg)![1]!.match(/M/g))
      .toHaveLength(4);
    expect(svgClean("s", svg).ok).toBe(true);
    expect(packagingSvgCheck(id, "s", svg).ok).toBe(true);
    const odd = svg.replace("</g>\n</svg>", '<path stroke="#123456"/></g>' +
      "\n</svg>");
    expect(packagingSvgCheck(id, "s", odd).ok).toBe(false);
  });
  it("sets the lockups from the kit, Arabic on the back", () => {
    const back = fl.panels.find((p) => p.name === "back")!;
    expect(back.lockup).toBe("bilingual");
    const ar = layout(id, "bilingual").items.filter((i) =>
      i.part === "arabic");
    expect(ar.length).toBeGreaterThan(0);
    expect(back.items).toHaveLength(layout(id, "bilingual").items.length);
    const plain = parseIdentity({ ...sidra, wordmark: {
      latin: sidra.wordmark.latin } });
    expect(sleeveFlat(plain, carton).panels[2]!.lockup).toBe("horizontal");
  });
});

describe("product label", () => {
  const fl = labelFlat(id, { w: 85, h: 55 });
  it("is the stated size with bleed and no fold line", async () => {
    const t = await trim(await flatPdf(id, fl));
    expect([t.w, t.h, t.bw].map((v) => Math.round(v * 100) / 100))
      .toEqual([85, 55, 3]);
    expect(fl.folds).toHaveLength(0);
    expect(flatSvg(id, fl)).not.toMatch(/id="fold"/);
  });
});

describe("pre-flight", () => {
  it("passes on every file the kit writes", async () => {
    const files = await packagingFiles(id);
    expect(files.map((f) => f.path).sort()).toEqual([
      "packaging/sidra-carton-sleeve.pdf",
      "packaging/sidra-carton-sleeve.svg",
      "packaging/sidra-label.pdf", "packaging/sidra-label.svg"]);
    for (const f of files) for (const c of f.checks) {
      expect(c.ok).toBe(true);
    }
    const names = byPath(files, "label.pdf").checks.map((c) => c.name);
    expect(names).toEqual(expect.arrayContaining(["bleed", "resolution",
      "print-vector", "packaging-dieline", "packaging-art"]));
  });
  it("refuses a PDF that is not the stated size", async () => {
    const fl = sleeveFlat(id, carton);
    const pdf = await flatPdf(id, fl);
    const wrong = { ...fl, trimW: fl.trimW + 5 };
    const r = await packagingPreflight(id, wrong, "x.pdf", pdf);
    expect(r.find((c) => c.name === "packaging-dieline")!.ok).toBe(false);
  });
  it("refuses a 2 mm bleed", async () => {
    const fl = sleeveFlat(id, carton);
    const doc = await PDFDocument.load(await flatPdf(id, fl));
    const pg = doc.getPage(0), t = pg.getTrimBox();
    pg.setBleedBox(t.x - 2 * MM, t.y - 2 * MM, t.width + 4 * MM,
      t.height + 4 * MM);
    const pdf = Buffer.from(await doc.save({ useObjectStreams: false }));
    const r = await packagingPreflight(id, fl, "x.pdf", pdf);
    expect(r.find((c) => c.name === "packaging-dieline")!.ok).toBe(false);
  });
  it("refuses RGB colour and artwork under the minimum size", async () => {
    const fl = sleeveFlat(id, carton);
    const pdf = await flatPdf(id, fl);
    const rgb = Buffer.from(pdf.toString("latin1").replace(" k\n",
      " k\n1 0 0 rg\n"), "latin1");
    const hasRgb = await packagingPreflight(id, fl, "x.pdf", rgb);
    expect(hasRgb.some((c) => !c.ok)).toBe(true);
    const tiny = sleeveFlat({ ...id, minSize: { ...id.minSize,
      printMm: 500 } }, carton);
    const r = await packagingPreflight({ ...id, minSize: { ...id.minSize,
      printMm: 500 } }, tiny, "x.pdf", pdf);
    expect(r.find((c) => c.name === "packaging-art")!.ok).toBe(false);
  });
});

describe("the kit", () => {
  it("carries the packaging folder", async () => {
    const kit = await buildKitFull(sidra, { profile: null });
    const p = kit.files.map((f) => f.path).filter((x) =>
      x.startsWith("packaging/"));
    expect(p).toHaveLength(4);
    expect(kit.checks.filter((c) => !c.ok)).toEqual([]);
    expect(JSON.parse(kit.manifest).matrix.packaging).toEqual(
      expect.arrayContaining(p));
  }, 120000);
});
