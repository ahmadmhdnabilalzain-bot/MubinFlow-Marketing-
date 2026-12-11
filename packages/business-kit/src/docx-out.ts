// The company profile and the letterhead as DOCX (docx, MIT). Real
// text and real styles, so the client changes a phone number in Word
// without breaking the layout. Arabic is set right to left: paragraph
// direction, run direction, an Arabic font for complex script, and a
// table that reads from the right.
import { AlignmentType, Document, Footer, Header, ImageRun, Packer,
  PageNumber, Paragraph, Table, TableCell, TableRow, TextRun, WidthType,
  BorderStyle } from "docx";
import type { Identity } from "@payroll/marketing-brand-kit";
import { type Tokens, family, tokensOf } from "./design";
import { type Block, type Section, sections } from "./content";
import type { View } from "./gate";
import { label } from "./labels";

export type Logo = { bytes: Buffer; w: number; h: number };
const hex = (h: string) => h.replace("#", "");
const NONE = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const NO_BORDERS = { top: NONE, bottom: NONE, left: NONE, right: NONE };

function fonts(t: Tokens) {
  return { ascii: family(t.body.latin), hAnsi: family(t.body.latin),
    cs: t.body.arabic ? family(t.body.arabic) : family(t.body.latin) };
}

function run(v: View, t: Tokens, text: string, o: { size?: number;
  colour?: string; bold?: boolean } = {}): TextRun {
  return new TextRun({ text, font: fonts(t), size: o.size ?? 21,
    color: hex(o.colour ?? t.ink), bold: o.bold ?? false,
    ...(v.dir === "rtl" ? { rightToLeft: true,
      language: { bidirectional: "ar-AE" } } : {}) });
}

const bidi = (v: View) => (v.dir === "rtl" ? { bidirectional: true } : {});

const para = (v: View, kids: (TextRun | ImageRun)[], extra = {}):
  Paragraph =>
  new Paragraph({ children: kids, ...bidi(v),
    alignment: AlignmentType.START, spacing: { after: 120 }, ...extra });

function rowsTable(v: View, t: Tokens, rows: [string, string][]): Table {
  const cell = (text: string, w: number, strong: boolean) =>
    new TableCell({ borders: NO_BORDERS, width: { size: w,
      type: WidthType.PERCENTAGE }, children: [para(v,
      [run(v, t, text, strong ? { bold: true, colour: t.primary,
        size: 19 } : {})])] });
  return new Table({ visuallyRightToLeft: v.dir === "rtl",
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: { ...NO_BORDERS, insideHorizontal: NONE,
      insideVertical: NONE },
    rows: rows.map(([k, val]) => new TableRow({
      children: [cell(k, 30, true), cell(val, 70, false)] })) });
}

function blockOut(v: View, t: Tokens, b: Block): (Paragraph | Table)[] {
  if (b.k === "para") return [para(v, [run(v, t, b.text)])];
  if (b.k === "rows") return [rowsTable(v, t, b.rows)];
  return b.items.map((x) => new Paragraph({ bullet: { level: 0 },
    ...bidi(v), spacing: { after: 80 },
    children: [run(v, t, x)] }));
}

function sectionOut(v: View, t: Tokens, s: Section) {
  return [new Paragraph({ heading: "Heading1", text: "",
    ...bidi(v), spacing: { before: 280, after: 120 },
    children: [run(v, t, s.title, { size: 30, colour: t.primary,
      bold: true })] }),
  ...s.blocks.flatMap((b) => blockOut(v, t, b))];
}

function head(v: View, t: Tokens, logo?: Logo): Header {
  const kids: (TextRun | ImageRun)[] = logo ? [new ImageRun({
    type: "png", data: logo.bytes,
    transformation: { width: logo.w, height: logo.h },
    altText: { name: v.name, description: v.name, title: v.name } })]
    : [run(v, t, v.name, { size: 26, colour: t.primary, bold: true })];
  return new Header({ children: [para(v, kids)] });
}

function foot(v: View, t: Tokens): Footer {
  return new Footer({ children: [para(v, [run(v, t, v.name, { size: 16 }),
    run(v, t, "   "), new TextRun({ children: [PageNumber.CURRENT],
      size: 16, font: fonts(t) })])] });
}

function doc(v: View, t: Tokens, kids: (Paragraph | Table)[],
  title: string, logo?: Logo): Document {
  return new Document({ title, creator: v.name, description: title,
    styles: { default: { document: { run: { font: fonts(t), size: 21 },
      paragraph: { spacing: { line: 300 } } } } },
    sections: [{ properties: { page: { size: { width: 11906,
      height: 16838 }, margin: { top: 1440, bottom: 1134, left: 1134,
      right: 1134 } } }, headers: { default: head(v, t, logo) },
    footers: { default: foot(v, t) }, children: kids }] });
}

export async function profileDocx(id: Identity, v: View,
  logo?: Logo): Promise<Buffer> {
  const t = tokensOf(id);
  const title = `${v.name}: ${label("profile", v.lang)}`;
  const kids: (Paragraph | Table)[] = [new Paragraph({ heading: "Title",
    ...bidi(v), spacing: { after: 200 },
    children: [run(v, t, label("profile", v.lang), { size: 52,
      colour: t.primary, bold: true })] }),
  para(v, [run(v, t, v.name, { size: 30, bold: true })]),
  ...sections(v).flatMap((s) => sectionOut(v, t, s))];
  return Buffer.from(await Packer.toBuffer(doc(v, t, kids, title, logo)));
}

/** A letterhead template: mark in the header, details in the footer,
 * an empty body for the client's letter. */
export async function letterheadDocx(id: Identity, v: View,
  logo?: Logo): Promise<Buffer> {
  const t = tokensOf(id);
  const bits = [v.address, v.phones[0], v.email, v.web,
    v.licence && `${label("licence", v.lang)}: ${v.licence}`,
    v.trn && `${label("trn", v.lang)}: ${v.trn}`]
    .filter((s): s is string => !!s);
  const body = [para(v, [run(v, t, " ")])];
  const d = new Document({ title: `${v.name}: letterhead`, creator: v.name,
    styles: { default: { document: { run: { font: fonts(t), size: 21 } } } },
    sections: [{ properties: { page: { size: { width: 11906,
      height: 16838 }, margin: { top: 2268, bottom: 1701, left: 1417,
      right: 1417 } } }, headers: { default: head(v, t, logo) },
    footers: { default: new Footer({ children: [para(v, [run(v, t,
      bits.join("  |  "), { size: 15 })])] }) }, children: body }] });
  return Buffer.from(await Packer.toBuffer(d));
}
