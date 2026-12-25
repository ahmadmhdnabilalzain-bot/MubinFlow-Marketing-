// The letterhead as DOCX (docx, MIT). Real
// text and real styles, so the client changes a phone number in Word
// without breaking the layout. Arabic is set right to left: paragraph
// direction, run direction and an Arabic font for complex script.
import { AlignmentType, Document, Footer, Header, ImageRun, Packer,
  Paragraph, TextRun } from "docx";
import type { Identity } from "@payroll/marketing-brand-kit";
import { type Tokens, family, tokensOf } from "./design";
import type { View } from "./gate";
import { phoneRun } from "./gate";
import { label } from "./labels";

export type Logo = { bytes: Buffer; w: number; h: number };
const hex = (h: string) => h.replace("#", "");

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

function head(v: View, t: Tokens, logo?: Logo): Header {
  const kids: (TextRun | ImageRun)[] = logo ? [new ImageRun({
    type: "png", data: logo.bytes,
    transformation: { width: logo.w, height: logo.h },
    altText: { name: v.name, description: v.name, title: v.name } })]
    : [run(v, t, v.name, { size: 26, colour: t.primary, bold: true })];
  return new Header({ children: [para(v, kids)] });
}

/** A letterhead template: mark in the header, details in the footer,
 * an empty body for the client's letter. */
export async function letterheadDocx(id: Identity, v: View,
  logo?: Logo): Promise<Buffer> {
  const t = tokensOf(id);
  const bits = [v.address, phoneRun(v, v.phones[0]!), v.email, v.web,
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
