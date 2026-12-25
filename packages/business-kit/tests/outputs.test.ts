import { describe, expect, it } from "vitest";
import jsQR from "jsqr";
import { PDFDocument } from "pdf-lib";
import { viewOf } from "../src/gate";
import { signature, sigColours, sigRecs, esc } from "../src/signature";
import { tokensOf } from "../src/design";
import { contrast } from "@payroll/marketing-brand-kit";
import { docxCheck, pdfCheck, pptxCheck, printCheck, qrCheck,
  signatureCheck, vcardCheck } from "../src/file-checks";
import { cardFace, letterhead, printPdf, BLEED, CARD, SAFE } from
  "../src/print";
import { CARD_MM } from "../src/takumi-cards";
import { chunks, deckPptx, MAX_CHARS } from "../src/pptx-out";
import { letterheadDocx } from "../src/docx-out";
import { encode, qrSvg } from "../src/qr";
import { mm, rect } from "../src/page";
import { sections } from "../src/content";
import { vcard } from "../src/vcard";
import { KitRefused, parseSheet } from "../src/types";
import { edit, identity, sheet } from "./fixtures";

const en = viewOf(sheet, "en"), ar = viewOf(sheet, "ar");

describe("email signature", () => {
  const html = signature(identity, en, ar, 0, "https://kuthban.example/l.png");
  it("is a table with inline CSS, text lines and an Arabic rtl block", () => {
    expect(html).toContain("<table");
    expect(html).not.toMatch(/<style|<script/);
    expect(html).toContain('dir="rtl"');
    expect(html).toContain("mailto:mariam@kuthban.example");
    expect(html).toContain("tel:+971501111111");
    expect(signatureCheck("s", html, ["Mariam Al Hosani", "مريم الحوسني"]).ok)
      .toBe(true);
    expect(Buffer.byteLength(html)).toBeLessThan(10 * 1024);
  });
  it("sets a logo with alt text and a fixed width", () => {
    const img = /<img [^>]*>/.exec(html)![0];
    expect(img).toContain('src="https://kuthban.example/l.png"');
    expect(img).toContain('alt="Kuthban Contracting LLC"');
    expect(img).toContain('width="120"');
  });
  it("keeps the card bans: no prefix, islands, two colours, no rule", () => {
    expect(html).not.toMatch(/Phone:|Email:|الهاتف:|البريد الإلكتروني:/);
    expect(html).toContain('<bdi dir="ltr">+971 50 111 1111</bdi>');
    expect(html).toContain('<bdi dir="ltr">kuthban.example</bdi>');
    expect(html).not.toMatch(/border-(left|right):|>https:\/\//);
    const colours = new Set(html.match(/#[0-9A-F]{6}/gi));
    expect(colours.size).toBeLessThanOrEqual(2);
    expect(html).not.toContain("Office 1");
  });
  it("shows the street address only for a shop or clinic", () => {
    const shop = viewOf({ ...sheet, store: true }, "en");
    expect(signature(identity, shop, undefined, 0)).toContain("Office 1");
  });
  it("holds its two colours to 4.5:1 on white, even for a pale brand", () => {
    const t = { ...tokensOf(identity), primary: "#7D8040", ink: "#9aa" +
      "08b" };
    const c = sigColours(t);
    expect(contrast(c.brand, "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
    expect(contrast(c.ink, "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
    expect(contrast(tokensOf(identity).primary, "#FFFFFF"))
      .toBeGreaterThanOrEqual(4.5);
  });
  it("makes records that say what the markup says", () => {
    const logo = "https://kuthban.example/l.png";
    for (const r of sigRecs(identity, en, ar, 0, logo)) {
      for (const l of r.lines) expect(html).toContain(esc(l.text));
      expect(r.boxes.map((b) => b.role)).toEqual(["logo"]);
      for (const h of r.hexes) expect(html).toContain(h);
    }
  });
  it("escapes markup in names", () => {
    expect(esc('<b>"x"&')).toBe("&lt;b&gt;&quot;x&quot;&amp;");
  });
  it("refuses an http logo and a missing person", () => {
    expect(() => signature(identity, en, ar, 0, "http://x.example/l.png"))
      .toThrow(KitRefused);
    expect(() => signature(identity, en, ar, 4)).toThrow(KitRefused);
  });
  it("flags script, tracking pixel, wide table, bad link, bad image", () => {
    const bad = html + "<script>1</script>" +
      '<img src="https://t.example/p.gif" width="1" height="1">' +
      '<table style="max-width:900px"><a href="http://x.example">x</a>' +
      '<img src="https://a.example/a.png">';
    const c = signatureCheck("s", bad, []);
    expect(c.ok).toBe(false);
    expect(c.detail.join(" ")).toMatch(/script/);
    expect(c.detail.join(" ")).toMatch(/one-pixel/);
    expect(c.detail.join(" ")).toMatch(/wider than 600/);
    expect(c.detail.join(" ")).toMatch(/link http:/);
    expect(c.detail.join(" ")).toMatch(/alt text/);
  });
  it("flags a signature over 10 KB", () => {
    expect(signatureCheck("s", html + "x".repeat(11000), []).detail)
      .toContain("over 10 KB");
  });
});

describe("vcard check", () => {
  it("flags a card with no phone, wrong version or missing name", () => {
    const c = vcardCheck("v", "BEGIN:VCARD\r\nVERSION:3.0\r\nFN:A\r\n" +
      "END:VCARD\r\n", ["B"]);
    expect(c.ok).toBe(false);
    expect(c.detail.join(" ")).toMatch(/4\.0/);
    expect(c.detail.join(" ")).toMatch(/no FN B/);
    expect(c.detail.join(" ")).toMatch(/no phone/);
    expect(vcardCheck("v", vcard(en, ar, 0), ["Mariam Al Hosani"]).ok)
      .toBe(true);
  });
});

describe("qr check", () => {
  const q = encode("https://kuthban.example");
  const svg = qrSvg(q);
  it("passes a code that reads back, big enough", () => {
    expect(qrCheck("q", q, svg, "#000000", "#FFFFFF", 20).ok).toBe(true);
  });
  it("flags weak contrast, a too-small print size, a payload mismatch", () => {
    expect(qrCheck("q", q, svg, "#C9921B", "#F6F2E9", 20).ok).toBe(false);
    expect(qrCheck("q", q, svg, "#000000", "#FFFFFF", 10).ok).toBe(false);
    const other = { ...q, text: "https://other.example" };
    expect(qrCheck("q", other, svg, "#000000", "#FFFFFF", 20).ok).toBe(false);
  });
});

describe("print pieces", () => {
  it("make a card 90 x 50 mm with 3 mm bleed and eight marks", async () => {
    const pc = cardFace(identity, en, 0);
    const out = printPdf(pc, "card");
    const d = await PDFDocument.load(out.rgb);
    const p = d.getPage(0);
    expect(p.getTrimBox().width).toBeCloseTo(mm(90), 1);
    expect(p.getTrimBox().height).toBeCloseTo(mm(50), 1);
    expect(p.getBleedBox().width).toBeCloseTo(mm(96), 1);
    expect(p.getBleedBox().height).toBeCloseTo(mm(56), 1);
    expect(CARD).toEqual([90, 50]);
    expect(CARD_MM).toEqual([90, 50]);
    expect((await printCheck("c", pc, out.rgb, false)).ok).toBe(true);
    expect(BLEED).toBe(3);
  });
  it("states plainly what the CMYK file is, or why there is none", () => {
    const out = printPdf(cardFace(identity, en, 0), "card");
    expect(out.note).toMatch(/PDF\/X-3 by Ghostscript|No CMYK file/);
    expect(out.note).not.toMatch(/certified|compliant/i);
  });
  it("keeps a letterhead's writing area over 60 per cent", async () => {
    const pc = letterhead(identity, en);
    expect((await printCheck("l", pc, printPdf(pc, "l").rgb, true)).ok)
      .toBe(true);
  });
  it("flags ink in the safe margin, a short bleed, a big footer",
    async () => {
    const pc = cardFace(identity, en, 0);
    const rgb = printPdf(pc, "c").rgb;
    const near = { ...pc, art: [...pc.art, rect(mm(1), mm(20), 20, 8,
      "#000000")] };
    expect((await printCheck("c", near, rgb, false)).detail.join(" "))
      .toMatch(/safe margin/);
    const short = { ...pc, page: { ...pc.page, items: [rect(0, 0,
      mm(90), mm(50), "#F6F2E9"), ...pc.page.items.slice(1)] } };
    expect((await printCheck("c", short, rgb, false)).detail.join(" "))
      .toMatch(/bleed/);
    const lh = letterhead(identity, en);
    const tall = { ...lh, art: [...lh.art, rect(mm(30), mm(100), 40, mm(120),
      "#000000")] };
    expect((await printCheck("l", tall, printPdf(lh, "l").rgb, true))
      .detail.join(" ")).toMatch(/clear for writing/);
    expect((await printCheck("c", { ...pc, minTypePt: 5 }, rgb, false)).ok)
      .toBe(false);
  });
  it("keeps the card QR readable on the page itself", () => {
    const q = encode("https://kuthban.example");
    const pc = cardFace(identity, ar, 0, { qr: q, qrSideMm: 20 });
    const item = pc.art.at(-1)!;
    const px = 6, w = Math.ceil(mm(90)) * px, h = Math.ceil(mm(50)) * px;
    const data = new Uint8ClampedArray(w * h * 4).fill(255);
    for (let i = 0; i < item.cmds.length; i += 5) {
      const a = item.cmds[i] as any, c = item.cmds[i + 2] as any;
      for (let y = Math.round(a.y * px); y < Math.round(c.y * px); y++) {
        for (let x = Math.round(a.x * px); x < Math.round(c.x * px); x++) {
          data.fill(0, (y * w + x) * 4, (y * w + x) * 4 + 3);
        }
      }
    }
    expect(jsQR(data, w, h)?.data).toBe("https://kuthban.example");
  });
});

describe("docx and deck checks", () => {
  it("flags a DOCX with no right-to-left markup for an Arabic edition",
    async () => {
      const docx = await letterheadDocx(identity, en);
      const c = docxCheck("d", docx, "ar", ["Kuthban Contracting LLC"]);
      expect(c.ok).toBe(false);
      expect(c.detail.join(" ")).toMatch(/right-to-left paragraph/);
      expect(docxCheck("d", docx, "en", ["Missing text"]).ok).toBe(false);
    });
  it("splits long text across slides within the budget", async () => {
    const long = parseSheet(edit((r) => {
      r.about.en = "word ".repeat(400).trim();
      r.services = Array.from({ length: 12 }, (_, i) => ({
        en: `Service ${i}`, ar: `خدمة ${i}` })) as never;
    }));
    const v = viewOf(long, "en");
    expect(chunks(v.about).every((c) => c.length <= MAX_CHARS)).toBe(true);
    const buf = await deckPptx(identity, v);
    expect(pptxCheck("d", buf, "en", [v.name]).ok).toBe(true);
  });
  it("flags a deck that is too short or not right to left", async () => {
    const buf = await deckPptx(identity, en);
    const c = pptxCheck("d", buf, "ar", ["nowhere"]);
    expect(c.ok).toBe(false);
    expect(c.detail.join(" ")).toMatch(/not right to left/);
  });
});

describe("pdf check and content order", () => {
  it("flags the wrong page count and size", async () => {
    const d = await PDFDocument.create();
    d.addPage([100, 100]);
    const buf = Buffer.from(await d.save());
    const c = await pdfCheck("x", buf, 3, mm(210), mm(297));
    expect(c.ok).toBe(false);
    expect(c.detail.join(" ")).toMatch(/1 pages, expected 3/);
    expect(c.detail.join(" ")).toMatch(/no title/);
  });
  it("orders sections by sector and skips empty ones", () => {
    const ids = (r: unknown) => sections(viewOf(parseSheet(r), "en"))
      .map((s) => s.id);
    expect(ids(edit((r) => { r.sector = "trade" as never; })))
      .toEqual(["about", "services", "contact"]);
    expect(ids(edit((r) => { r.sector = "contracting" as never; })))
      .toEqual(["about", "services", "team", "contact"]);
  });
});

describe("the UAE card is 90 x 50 mm (matrix K03)", () => {
  it("every face keeps its ink inside the 5 mm safe area", () => {
    for (const face of ["front", "back"] as const) {
      const pc = cardFace(identity, en, 0, face === "back"
        ? { face, qr: encode("https://kuthban.example") } : { face });
      expect(pc.trim).toEqual([90, 50]);
      const rec = pc.rec;
      if (!rec) throw new Error(`the ${face} has no record`);
      expect(rec.trimMm).toEqual([90, 50]);
      for (const l of rec.lines) {
        expect(l.baselineMm).toBeLessThanOrEqual(50 - SAFE + 0.5);
      }
      for (const b of rec.boxes) {
        expect(b.yMm).toBeGreaterThanOrEqual(SAFE - 0.5);
        expect(b.yMm + b.hMm).toBeLessThanOrEqual(50 - SAFE + 0.5);
      }
    }
  });
});
