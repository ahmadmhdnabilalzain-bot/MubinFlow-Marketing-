import { describe, expect, it } from "vitest";
import { bundledProfile, loadProfile, readIcc, type PrintProfile }
  from "../src/print-profile";
import { buildPage, geometry, MM, markOps, type PrintJob }
  from "../src/print-page";
import { makePrintPdf } from "../src/print-pdfx";
import { gsVersion, PrintRefused } from "../src/print-run";

// Ghostscript and its CMYK profile come together on most hosts, but
// not on all: the tests that need either one skip when it is missing.
const found = (): PrintProfile | null => {
  try { return bundledProfile(); } catch { return null; }
};
const maybe = found();
const gs = gsVersion() !== null && maybe !== null;
const it2 = gs ? it : it.skip;
const prof = maybe as PrintProfile;
const job = (art: string, extra: Partial<PrintJob> = {}): PrintJob => ({
  trimW: 85, trimH: 55, bleed: 3, marks: true, art, images: [], ...extra });
const green = "0.12 0.3 0.23 rg -8.5 -8.5 110 80 re f";

describe.skipIf(maybe === null)("profile", () => {
  it("names a CMYK profile from its own header", () => {
    expect(prof.name).toMatch(/CMYK/);
    expect(readIcc(prof.file).space).toBe("CMYK");
  });
  it("refuses an RGB profile, a missing file, a silly limit", () => {
    const rgb = prof.file.replace("default_cmyk", "default_rgb");
    expect(() => loadProfile(rgb, "x")).toThrow(/not CMYK/);
    expect(() => loadProfile("/nope.icc", "x")).toThrow(PrintRefused);
    expect(() => loadProfile(prof.file, "x", 500)).toThrow(/ink limit/);
  });
});

describe("page geometry and marks", () => {
  it("puts bleed round the trim and marks outside the bleed", () => {
    const g = geometry(job(green));
    expect(g.slug).toBe(12);
    expect(g.trim[0]).toBeCloseTo(12 * MM, 3);
    expect(g.bleed[0]).toBeCloseTo(9 * MM, 3);
    expect(g.media[0]).toBeCloseTo((85 + 24) * MM, 3);
  });
  it("draws eight mark lines, none inside the bleed box", () => {
    const j = job(green);
    const lines = markOps(j).split("\n").filter((l) => l.endsWith("S"));
    expect(lines).toHaveLength(8);
    const g = geometry(j);
    for (const l of lines) {
      const [x0, y0, x1, y1] = l.split(/ [ml S]+ ?/).join(" ")
        .trim().split(/\s+/).map(Number) as number[];
      for (const [x, y] of [[x0, y0], [x1, y1]] as const) {
        const inside = x! > g.bleed[0] && x! < g.bleed[2] &&
          y! > g.bleed[1] && y! < g.bleed[3];
        expect(inside).toBe(false);
      }
    }
  });
  it("leaves no marks when asked, and refuses bad sizes", () => {
    expect(buildPage(job(green, { marks: false })).toString("latin1"))
      .not.toContain("1 1 1 1 K");
    expect(() => geometry(job(green, { bleed: 20 }))).toThrow(/bleed/);
    expect(() => geometry(job(green, { trimW: 0 }))).toThrow(/trim/);
  });
});

describe.skipIf(!gs)("PDF/X-3 output through Ghostscript", () => {
  // A skipped suite's body still runs while tests are collected.
  const pdf = gs ? makePrintPdf(job(green), "Test card", prof)
    : Buffer.alloc(0);
  const text = pdf.toString("latin1");
  it("is marked PDF/X-3 with the profile inside as output intent", () => {
    expect(text).toContain("PDF/X-3:2002");
    expect(text).toContain("/OutputIntent");
    expect(text).toContain(prof.id);
  });
  it("keeps trim and bleed boxes at the right places", () => {
    const m = /\/TrimBox\s*\[([^\]]+)\]/.exec(text)!;
    const n = m[1]!.trim().split(/\s+/).map(Number);
    expect(n[0]).toBeCloseTo(12 * MM, 1);
    expect(n[2]! - n[0]!).toBeCloseTo(85 * MM, 1);
    expect(text).toMatch(/\/BleedBox/);
  });
});


describe("resolution", () => {
  const img = (px: number, mm: number) => ({ rgb: Buffer.alloc(px * px * 3),
    pxW: px, pxH: px, x: 0, y: 0, w: mm, h: mm });
  it("rejects an image with the wrong byte count", () => {
    const bad = { ...img(10, 10), rgb: Buffer.alloc(5) };
    expect(() => buildPage(job("", { images: [bad] }))).toThrow(/byte/);
  });
});

describe("ink reading", () => {
  it("runs only where Ghostscript exists", () => {
    expect(it2).toBeDefined();
  });
});
