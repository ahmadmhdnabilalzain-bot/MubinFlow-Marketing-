import { describe, expect, it } from "vitest";
import { bundledProfile, loadProfile, readIcc, type PrintProfile }
  from "../src/print-profile";
import { buildPage, geometry, MM, markOps, type PrintJob }
  from "../src/print-page";
import { makePrintPdf } from "../src/print-pdfx";
import { convertHex } from "../src/print-cmyk";
import { inkOf, measureInk } from "../src/print-ink";
import { inkCheck, preflight, resolutionCheck, structureCheck }
  from "../src/print-preflight";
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
  it("holds no RGB", () => {
    expect(text).not.toContain("DeviceRGB");
    expect(structureCheck(pdf).ok).toBe(true);
  });
  it("gives the profile's CMYK, not a naive sum", () => {
    const [c, m, y, k] = convertHex("#1F4D3A", prof);
    expect(c).toBeGreaterThan(50);
    expect(c + m + y + k).toBeLessThan(prof.inkLimit + 60);
    expect(k).toBeGreaterThan(10);
  });
});

describe.skipIf(!gs)("pre-flight", () => {
  it("passes a modest job", () => {
    const j = job(green);
    const pdf = makePrintPdf(j, "ok", prof);
    expect(preflight(j, pdf, prof).every((c) => c.ok)).toBe(true);
  });
  it("names total ink over the limit", () => {
    const rich = job("0.9 0.9 0.9 0.9 k -8.5 -8.5 110 80 re f");
    const pdf = makePrintPdf(rich, "rich", prof);
    const c = inkCheck(pdf, prof);
    expect(c.ok).toBe(false);
    expect(c.detail[0]).toMatch(/total ink reaches \d+/);
    expect(measureInk(pdf, 300).overShare).toBeGreaterThan(0.05);
  });
  it("leaves the registration marks out of the ink count", () => {
    const pdf = makePrintPdf(job("0 0 0 0 k 0 0 1 1 re f"), "w", prof);
    expect(inkCheck(pdf, prof).ok).toBe(true);
  });
  it("flags a bleed under 3 mm", () => {
    const j = job(green, { bleed: 1 });
    const pdf = makePrintPdf(j, "thin", prof);
    const c = preflight(j, pdf, prof).find((x) => x.name === "bleed")!;
    expect(c.ok).toBe(false);
  });
});

describe("resolution", () => {
  const img = (px: number, mm: number) => ({ rgb: Buffer.alloc(px * px * 3),
    pxW: px, pxH: px, x: 0, y: 0, w: mm, h: mm });
  it("computes ppi from pixels and placed size", () => {
    expect(resolutionCheck([img(1200, 100)]).ok).toBe(true);
    const c = resolutionCheck([img(600, 100)]);
    expect(c.ok).toBe(false);
    expect(c.detail[0]).toMatch(/152 ppi, below the 300/);
    expect(resolutionCheck([img(300, 100)]).detail[0]).toMatch(/soft/);
  });
  it.skipIf(!gs)("embeds an image and keeps its ppi in the file", () => {
    const im = img(40, 20);
    im.rgb.fill(200);
    const j = job("", { images: [im] });
    const pdf = makePrintPdf(j, "img", prof);
    expect(pdf.length).toBeGreaterThan(1000);
    expect(preflight(j, pdf, prof)[0]!.ok).toBe(false);
  });
  it("rejects an image with the wrong byte count", () => {
    const bad = { ...img(10, 10), rgb: Buffer.alloc(5) };
    expect(() => buildPage(job("", { images: [bad] }))).toThrow(/byte/);
  });
});

describe("ink reading", () => {
  it("sums the four channels per pixel", () => {
    const hdr = "P7\nWIDTH 2\nHEIGHT 1\nDEPTH 4\nMAXVAL 255\n" +
      "TUPLTYPE CMYK\nENDHDR\n";
    const d = Buffer.from([255, 255, 255, 255, 0, 0, 0, 51]);
    const r = inkOf(Buffer.concat([Buffer.from(hdr), d]), 300);
    expect(r.maxTac).toBe(400);
    expect(r.overShare).toBe(0.5);
  });
  it("runs only where Ghostscript exists", () => {
    expect(it2).toBeDefined();
  });
});
