// Made-up papers for the proofs, built here: a zip writer for Office
// files, a PNG encoder, PDFs with text and PDFs that are pictures, and
// the scripted stand-in for the model that sees. Nothing is real.
import { crc32, deflateSync } from "node:zlib";
import { PDFDocument, StandardFonts } from "pdf-lib";
import type { See, SeeReply, SeeRequest } from "../src/types";

const enc = new TextEncoder();

/** A zip file of stored entries. */
export function zipOf(files: Record<string, string | Uint8Array>) {
  const parts: Uint8Array[] = []; const central: Uint8Array[] = [];
  let off = 0;
  for (const [name, v] of Object.entries(files)) {
    const data = typeof v === "string" ? enc.encode(v) : v;
    const n = enc.encode(name); const crc = crc32(data);
    const head = Buffer.alloc(30); head.writeUInt32LE(0x04034b50, 0);
    head.writeUInt16LE(20, 4); head.writeUInt32LE(crc, 14);
    head.writeUInt32LE(data.length, 18); head.writeUInt32LE(data.length, 22);
    head.writeUInt16LE(n.length, 26);
    const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0);
    c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6);
    c.writeUInt32LE(crc, 16); c.writeUInt32LE(data.length, 20);
    c.writeUInt32LE(data.length, 24); c.writeUInt16LE(n.length, 28);
    c.writeUInt32LE(off, 42);
    parts.push(head, n, data); central.push(c, n);
    off += 30 + n.length + data.length;
  }
  const cd = Buffer.concat(central);
  const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(Object.keys(files).length, 8);
  end.writeUInt16LE(Object.keys(files).length, 10);
  end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(off, 16);
  return new Uint8Array(Buffer.concat([...parts, cd, end]));
}

/** A grey PNG of bars: a picture with nothing a machine can take. */
export function pngOf(w = 64, h = 48): Uint8Array {
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    raw[y * (w + 1) + 1 + x] = (x >> 3) % 2 ? 40 : 220;
  }
  const chunk = (t: string, d: Buffer) => {
    const b = Buffer.alloc(12 + d.length);
    b.writeUInt32BE(d.length, 0); b.write(t, 4, "latin1");
    d.copy(b, 8);
    b.writeUInt32BE(crc32(b.subarray(4, 8 + d.length)), 8 + d.length);
    return b;
  };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 0;
  return new Uint8Array(Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0))]));
}

/** A PDF: each entry is a page of text lines, or null for a page
 * that is only a picture (a scan). */
export async function pdfOf(pages: (string[] | null)[]) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const img = await doc.embedPng(pngOf());
  for (const lines of pages) {
    const p = doc.addPage([400, 300]);
    if (lines === null) { p.drawImage(img, { x: 20, y: 20, width: 360,
      height: 260 }); continue; }
    lines.forEach((l, i) => p.drawText(l, { x: 20, y: 270 - i * 18,
      size: 11, font }));
  }
  return doc.save();
}

const W = "xmlns:w=\"http://schemas.openxmlformats.org/wordprocessingml"
  + "/2006/main\"";
/** A Word file of paragraphs and one table. */
export function docxOf(paras: string[], rows: string[][] = []) {
  const p = (t: string) => `<w:p><w:r><w:t>${t}</w:t></w:r></w:p>`;
  const tbl = rows.length === 0 ? "" : `<w:tbl>${rows.map((r) =>
    `<w:tr>${r.map((c) => `<w:tc>${p(c)}</w:tc>`).join("")}</w:tr>`)
    .join("")}</w:tbl>`;
  return zipOf({ "word/document.xml": `<w:document ${W}><w:body>${
    paras.map(p).join("")}${tbl}</w:body></w:document>` });
}

/** A Word file that is only a picture. */
export const docxPicture = () => zipOf({
  "word/document.xml": `<w:document ${W}><w:body/></w:document>`,
  "word/media/image1.png": pngOf() });

/** A PowerPoint file, one slide for each list of lines. */
export function pptxOf(slides: string[][]) {
  const files: Record<string, string> = {};
  slides.forEach((s, i) => { files[`ppt/slides/slide${i + 1}.xml`] =
    `<p:sld>${s.map((t) => `<a:p><a:r><a:t>${t}</a:t></a:r></a:p>`)
      .join("")}</p:sld>`; });
  return zipOf(files);
}

/** An Excel file: one sheet of rows of strings. */
export function xlsxOf(name: string, rows: string[][]) {
  const all = rows.flat(); const idx = (s: string) => all.indexOf(s);
  const col = (n: number) => String.fromCharCode(65 + n);
  const sheet = rows.map((r, y) => `<row r="${y + 1}">${r.map((c, x) =>
    c === "" ? "" : `<c r="${col(x)}${y + 1}" t="s"><v>${idx(c)}</v></c>`)
    .join("")}</row>`).join("");
  return zipOf({
    "xl/workbook.xml": `<workbook><sheets><sheet name="${name}" `
      + "sheetId=\"1\"/></sheets></workbook>",
    "xl/sharedStrings.xml": `<sst>${all.map((s) =>
      `<si><t>${s}</t></si>`).join("")}</sst>`,
    "xl/worksheets/sheet1.xml": `<worksheet><sheetData>${sheet}`
      + "</sheetData></worksheet>" });
}

/** A scripted model: answers what `say` makes of the request. */
export function scripted(say: (r: SeeRequest) => unknown,
  o: { model?: string; cost?: number } = {}):
{ see: See; calls: SeeRequest[] } {
  const calls: SeeRequest[] = [];
  const see: See = async (r) => {
    calls.push(r);
    const v = say(r);
    const text = typeof v === "string" ? v : JSON.stringify(v);
    const reply: SeeReply = { text, model: o.model ?? "scripted-model",
      costMicros: o.cost ?? 1000 };
    return reply;
  };
  return { see, calls };
}

/** An answer: the asked pages, each with its lines, and fields. */
export const answerFor = (r: SeeRequest, lines: Record<number, string[]>,
  fields: unknown[] = []) => ({
  pages: r.parts.map((p) => ({ page: Number(p.label.replace(
    "page ", "")), lines: lines[Number(p.label.replace("page ", ""))]
    ?? [] })), fields });
