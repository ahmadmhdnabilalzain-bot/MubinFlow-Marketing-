import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { hasOcrData, runCheck } from "@payroll/marketing-arabic-check";
import { FORM_KINDS, KitRefused, renderForm, totals } from "../src";
import { visual } from "../src/forms-text";
import { tokensOf } from "../src/design";
import { DATA } from "./forms-data";
import { edit, identity, sheet } from "./fixtures";
import { hasPdftoppm, inkIn, raster, rasterPng } from "./forms-raster";

const make = (lang: "en" | "ar" | "both", data: unknown, sh = sheet) =>
  renderForm({ identity, sheet: sh, lang, data });
const letter = (subject: string, lang: "en" | "ar" = "ar") =>
  make(lang, { kind: "letterhead", subject, paragraphs: ["x"] });
const raster_ = it.skipIf(!hasPdftoppm());

describe("every form, every language", () => {
  for (const kind of FORM_KINDS) {
    for (const lang of ["en", "ar", "both"] as const) {
      it(`${kind} in ${lang} is one A4 page`, async () => {
        const data = DATA[kind][lang === "both" ? "en" : lang];
        const doc = await PDFDocument.load(await make(lang, data));
        expect(doc.getPageCount()).toBe(1);
        const { width, height } = doc.getPage(0).getSize();
        expect(Math.round(width)).toBe(595);
        expect(Math.round(height)).toBe(842);
      });
    }
  }
});

describe("data it takes", () => {
  it("refuses more rows than the page holds", async () => {
    const rows = Array.from({ length: 13 }, () => ({ description: "x",
      qty: 1, unit: 1 }));
    await expect(make("en", { ...DATA.invoice.en, rows }))
      .rejects.toBeInstanceOf(KitRefused);
  });
  it("refuses an Arabic edition when the sheet has no Arabic", async () => {
    const raw = edit((r) => { delete (r.legalName as { ar?: string }).ar; });
    const { parseSheet } = await import("../src/types");
    await expect(make("ar", DATA.invoice.ar, parseSheet(raw)))
      .rejects.toThrow(/Arabic/);
  });
  it("adds rows and tax in whole fils", () => {
    expect(totals([{ qty: 3, unit: 0.1 }, { qty: 1, unit: 0.2 }], 5))
      .toEqual({ sub: 0.5, tax: 0.03, total: 0.53 });
  });
});

describe("right to left", () => {
  it("turns runs of digits the right way round", () => {
    expect(visual("رقم 2025-123")).toBe("رقم 321-5202");
    expect(visual("Plain 2025")).toBe("Plain 2025");
    expect(visual("الضريبة 5%")).toBe("الضريبة %5");
  });
  raster_("puts the Arabic title at the right, English at the left",
    async () => {
      const ar = inkIn(raster(await make("ar", DATA.quotation.ar)),
        [18, 192, 50, 60]);
      const en = inkIn(raster(await make("en", DATA.quotation.en)),
        [18, 192, 50, 60]);
      expect(ar.maxX).toBeGreaterThan(185);
      expect(en.minX).toBeLessThan(25);
    }, 60000);
});

const strings = (v: unknown): string[] =>
  typeof v === "string" ? [v] : Array.isArray(v) ? v.flatMap(strings)
    : v && typeof v === "object" ? Object.values(v).flatMap(strings) : [];
const ARABIC = /[؀-ۿ]/;

describe("the Arabic comes out joined", () => {
  it("passes arabic-check's shaping rules on every Arabic string", async () => {
    const t = tokensOf(identity);
    const text = Object.values(DATA).flatMap((d) => strings(d.ar))
      .filter((s) => ARABIC.test(s)).join(" ");
    const { result } = await runCheck({ text, font: t.body.arabic! });
    expect(result.findings.filter((f) => f.level === "error")).toEqual([]);
  }, 120000);
  const s = "المقاولات والتشطيبات الداخلية";
  raster_("draws connected letters, not isolated forms", async () => {
    const box: [number, number, number, number] = [18, 192, 60, 69];
    const joined = inkIn(raster(await letter(s)), box);
    const apart = inkIn(raster(await letter([...s].join("‌"))), box);
    expect(joined.longestRun / joined.width).toBeGreaterThan(0.15);
    expect(apart.longestRun / apart.width).toBeLessThan(0.08);
    expect(joined.longestRun).toBeGreaterThan(apart.longestRun * 3);
  }, 60000);
  it.skipIf(!hasPdftoppm() || !hasOcrData())("reads the page back",
    async () => {
      const png = rasterPng(await letter(s), 300);
      const { result } = await runCheck({ png, pngSize: 32, expected: s });
      expect(result.verdict).not.toBe("failed");
    }, 120000);
});

describe("the brand band", () => {
  // The top of every form is a solid band of the main colour, in both
  // directions; a form drawn without it is plain paper there.
  const share = (g: ReturnType<typeof raster>, mm: number[]): number => {
    const [x0, x1, y0, y1] = mm.map((v) => Math.round(v * g.dpi / 25.4)) as
      [number, number, number, number];
    let n = 0, t = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      t++; if (g.px[y * g.w + x]! < 140) n++;
    }
    return n / t;
  };
  for (const kind of FORM_KINDS.filter((k) => k !== "certificate")) {
    for (const lang of ["en", "ar"] as const) {
      raster_(`${kind} in ${lang} opens with the main-colour band`,
        async () => {
          const g = raster(await make(lang, DATA[kind][lang]), 100);
          expect(share(g, [1, 209, 1, 8])).toBeGreaterThan(0.9);
          expect(share(g, [1, 209, 44, 48])).toBeLessThan(0.1);
        });
    }
  }
  for (const lang of ["en", "ar"] as const) {
    raster_(`the certificate in ${lang} is framed in the main colour`,
      async () => {
        const g = raster(await make(lang, DATA.certificate[lang]), 100);
        expect(share(g, [7.3, 8.3, 20, 270])).toBeGreaterThan(0.9);
      });
  }
});
