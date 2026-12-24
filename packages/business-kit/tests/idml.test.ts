import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { allTemplates, templateArabic, templatePdf, writeIdml,
  MIMETYPE, PANELS, template, TEMPLATE_IDS } from "../src/idml";
import { MM } from "../src/page";
import { readZip } from "../src/zip";
import { identity } from "./fixtures";

// made-up client families
const OWN = { en: "Kuthban Sans", ar: "Kuthban Naskh" };
const PAGES = { "card-band": 2, "card-type": 2, "tri-fold": 2,
  "profile-a4": 8, letterhead: 1 };
const txt = (z: Map<string, Buffer>, n: string) => z.get(n)!.toString();

describe("IDML package", () => {
  it("makes ten templates: five, in English and Arabic", () => {
    expect(allTemplates(OWN)).toHaveLength(10);
  });

  it.each(allTemplates(OWN).map((t) => [t.id, t] as const))(
    "%s opens as a zip with the required parts", (_id, t) => {
      const buf = writeIdml(t), z = readZip(buf);
      expect([...z.keys()][0]).toBe("mimetype");
      expect(txt(z, "mimetype")).toBe(MIMETYPE);
      // the mimetype entry is stored, not compressed, and first
      expect(buf.readUInt16LE(8)).toBe(0);
      expect(buf.toString("latin1", 30, 38)).toBe("mimetype");
      for (const n of ["META-INF/container.xml", "designmap.xml",
        "Resources/Graphic.xml", "Resources/Fonts.xml",
        "Resources/Styles.xml", "Resources/Preferences.xml",
        "XML/Tags.xml", "XML/BackingStory.xml",
        "MasterSpreads/MasterSpread_ub.xml"]) {
        expect(z.has(n), n).toBe(true);
      }
      const map = txt(z, "designmap.xml");
      const refs = [...map.matchAll(/src="([^"]+)"/g)].map((m) => m[1]!);
      for (const r of refs) expect(z.has(r), r).toBe(true);
      const pages = [...z.keys()].filter((k) => k.startsWith("Spreads/"))
        .map((k) => txt(z, k)).join("")
        .match(/<Page /g)?.length;
      expect(pages).toBe(PAGES[t.id.replace(/-(en|ar)$/, "") as
        keyof typeof PAGES]);
    });

  it("every XML part is well formed (tags balance)", () => {
    for (const t of allTemplates(OWN)) {
      for (const [n, b] of readZip(writeIdml(t))) {
        if (!n.endsWith(".xml")) continue;
        const stack: string[] = [];
        const body = b.toString().replace(/<\?[\s\S]*?\?>/g, "");
        for (const m of body.matchAll(/<(\/?)([\w:.-]+)[^>]*?(\/?)>/g)) {
          if (m[3]) continue;
          if (m[1]) expect(stack.pop(), `${t.id} ${n}`).toBe(m[2]);
          else stack.push(m[2]!);
        }
        expect(stack, `${t.id} ${n}`).toEqual([]);
      }
    }
  });

  it("names CMYK swatches and paragraph styles", () => {
    const z = readZip(writeIdml(template("card-band", "en", OWN.en)));
    const g = txt(z, "Resources/Graphic.xml");
    expect(g).toMatch(/Space="CMYK"[^>]*ColorValue="100 60 0 40"/);
    expect(g).not.toMatch(/Space="RGB"/);
    const s = txt(z, "Resources/Styles.xml");
    for (const n of ["Display", "Heading", "Body", "Small", "Contact"]) {
      expect(s).toContain(`Self="ParagraphStyle/${n}"`);
    }
  });

  it("carries fonts by name only, never a font file", () => {
    for (const t of allTemplates(OWN)) {
      const z = readZip(writeIdml(t));
      expect([...z.keys()].some((k) => /\.(ttf|otf|woff2?)$/i.test(k)))
        .toBe(false);
      expect(txt(z, "Resources/Fonts.xml")).toMatch(
        t.lang === "ar" ? /Kuthban Naskh/ : /Kuthban Sans/);
      expect(txt(z, "Resources/Fonts.xml")).not.toMatch(/Noto|Inter\b/);
    }
  });

  it("sets bleed and safe area in the document preferences", () => {
    const z = readZip(writeIdml(template("letterhead", "en", OWN.en)));
    const p = txt(z, "Resources/Preferences.xml");
    const b = (3 * MM).toFixed(3).replace(/\.?0+$/, "");
    expect(p).toContain(`DocumentBleedTopOffset="${b}"`);
    expect(p).toContain(`Top="${(5 * MM).toFixed(3)}"`);
  });

  it("Arabic editions bind right to left and mirror frames", () => {
    const en = template("card-band", "en", OWN.en);
    const ar = template("card-band", "ar", OWN.ar);
    expect(txt(readZip(writeIdml(ar)), "Resources/Preferences.xml"))
      .toContain('PageBinding="RightToLeftBinding"');
    expect(txt(readZip(writeIdml(en)), "Resources/Preferences.xml"))
      .toContain('PageBinding="LeftToRightBinding"');
    const name = (t: typeof en) => t.pages[0]!.frames.find((f) =>
      f.kind === "text" && f.label === "Name")!;
    expect(name(en).x + name(ar).x + name(en).w).toBe(90);
    const s = txt(readZip(writeIdml(ar)), "Resources/Styles.xml");
    expect(s).toContain('ParagraphDirection="RightToLeftDirection"');
  });

  it("tri-fold panels sum to the sheet and mirror in Arabic", () => {
    for (const k of ["outside", "inside"] as const) {
      expect(PANELS[k].reduce((a: number, b) => a + b, 0)).toBe(297);
    }
    const en = template("tri-fold", "en", OWN.en);
    const ar = template("tri-fold", "ar", OWN.ar);
    const f = (t: typeof en) => t.pages[0]!.folds!;
    expect(f(en)).toEqual([97, 197]);
    expect(f(ar)).toEqual([100, 200]);
    expect(PANELS.outside[0]).toBeLessThan(PANELS.outside[1]);
  });

  it("the 8-page profile is facing and spreads pair after the cover", () => {
    const z = readZip(writeIdml(template("profile-a4", "en", OWN.en)));
    expect([...z.keys()].filter((k) => k.startsWith("Spreads/")))
      .toHaveLength(5);
    expect(txt(z, "Resources/Preferences.xml")).toContain(
      'FacingPages="true"');
  });

  it("marks the Arabic it carries for the attested-usage check", () => {
    const lines = templateArabic(template("profile-a4", "ar", OWN.ar));
    expect(lines.length).toBeGreaterThan(3);
    expect(lines.every((l) => l.check === "attested-usage-pending"))
      .toBe(true);
    expect(templateArabic(template("profile-a4", "en", OWN.en)))
      .toHaveLength(0);
  });
});

describe("proof PDF from the existing writer", () => {
  it.each(TEMPLATE_IDS.flatMap((i) => (["en", "ar"] as const)
    .map((l) => [i, l] as const)))("%s %s: pages and sizes match",
    async (i, l) => {
      const t = template(i, l, OWN[l]);
      const doc = await PDFDocument.load(await templatePdf(t, identity));
      expect(doc.getPageCount()).toBe(t.pages.length);
      doc.getPages().forEach((p, k) => {
        expect(p.getWidth()).toBeCloseTo(t.pages[k]!.w * MM, 1);
        expect(p.getHeight()).toBeCloseTo(t.pages[k]!.h * MM, 1);
      });
    });

  it("planted, no client font: no file is laid out", () => {
    expect(() => template("letterhead", "en", " ")).toThrow(/font/);
  });
});
