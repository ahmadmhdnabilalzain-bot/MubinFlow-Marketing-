import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { bbox, parsePath, union } from "../src/geometry";
import { buildKitFull } from "../src/kit-extra";
import { layout } from "../src/lockups";
import { MM } from "../src/print-page";
import { SIGNS, placeLogo, signPdf, signPdfCheck, signSvg, signSvgCheck,
  signageFiles, signagePaths } from "../src/signage";
import { sidra } from "./brands";

const logoBox = (svg: string) => union([...svg.matchAll(/ d="([^"]+)"/g)]
  .slice(1).map((m) => bbox(parsePath(m[1]!))));

describe("signage flats", () => {
  it("makes four signs, each at a stated scale and real size", () => {
    expect(SIGNS.map((s) => s.id)).toEqual(["fascia", "a-frame",
      "door-vinyl", "van-side"]);
    for (const s of SIGNS) {
      const f = placeLogo(sidra, s), svg = signSvg(sidra, f);
      expect(svg).toContain(`viewBox="0 0 ${s.wMm} ${s.hMm}"`);
      expect(svg).toContain(`width="${s.wMm / s.scale}mm"`);
      expect(svg).toContain(`real size ${s.wMm} x ${s.hMm} mm`);
      expect(svg).toContain(`drawn at 1:${s.scale}`);
    }
  });

  it("keeps the logo's clear space on every side, at real size", () => {
    for (const s of SIGNS) {
      const f = placeLogo(sidra, s), b = logoBox(signSvg(sidra, f));
      const lk = layout(sidra, f.lockup.name);
      const c = lk.clear * f.k;
      expect(c).toBeCloseTo(f.clearMm, 6);
      for (const gap of [b.x0, b.y0, s.wMm - b.x1, s.hMm - b.y1]) {
        expect(gap).toBeGreaterThanOrEqual(c - 0.01);
      }
    }
  });

  it("the check refuses a logo pushed into its clear space", () => {
    const f = placeLogo(sidra, SIGNS[0]!);
    const bad = { ...f, clearMm: f.clearMm * 3 };
    const c = signSvgCheck(sidra, "x.svg", signSvg(sidra, f), bad);
    expect(c.ok).toBe(false);
    expect(c.detail.join(" ")).toContain("clear space");
  });

  it("writes the PDF at 1:scale, CMYK, no font, not PDF/X", async () => {
    for (const s of SIGNS) {
      const f = placeLogo(sidra, s), pdf = await signPdf(sidra, f);
      const { width, height } = (await PDFDocument.load(pdf)).getPage(0)
        .getSize();
      expect(width).toBeCloseTo((s.wMm / s.scale) * MM, 1);
      expect(height).toBeCloseTo((s.hMm / s.scale) * MM, 1);
      expect(pdf.toString("latin1")).not.toMatch(/\/Font\b|OutputIntents/);
      expect((await signPdfCheck("x.pdf", pdf, f)).ok).toBe(true);
    }
  });

  it("the PDF check refuses a page at the wrong scale", async () => {
    const f = placeLogo(sidra, SIGNS[1]!), pdf = await signPdf(sidra, f);
    const wrong = { ...f, sign: { ...f.sign, scale: f.sign.scale * 2 } };
    expect((await signPdfCheck("x.pdf", pdf, wrong)).ok).toBe(false);
  });

  it("the full kit holds the signage folder, every check passing",
    async () => {
      const kit = await buildKitFull(sidra, { profile: null });
      const have = new Set(kit.files.map((f) => f.path));
      for (const p of signagePaths(sidra.slug)) expect(have.has(p)).toBe(true);
      expect(kit.checks.filter((c) => !c.ok)).toEqual([]);
      expect(JSON.parse(kit.manifest).matrix.signage.length).toBe(9);
    }, 120000);

  it("lists real sizes in the note", async () => {
    const files = await signageFiles(sidra);
    const note = files.find((f) => f.path.endsWith("notes.md"))!;
    const t = note.bytes.toString("utf8");
    for (const s of SIGNS) expect(t).toContain(`${s.wMm} x ${s.hMm} mm`);
  });
});
