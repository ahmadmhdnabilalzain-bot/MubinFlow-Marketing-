// The print step stays with pdf-lib: Takumi sets the page, this adds
// 3 mm bleed (the ground colour carried past the trim) and crop marks
// around it. Takumi writes RGB only and has no bleed, marks or CMYK of
// its own, so no CMYK file comes from this path; the existing outline
// pieces (print.ts) keep the Ghostscript CMYK branch.
import { BLEED } from "./card-size";
import { PDFDocument, rgb } from "pdf-lib";
import { MM } from "./page";

export const BLEED_MM = BLEED, SLUG_MM = 8;

const channel = (hex: string, i: number): number =>
  parseInt(hex.slice(i, i + 2), 16) / 255;

/** Each page of `art` (at trim size) on a sheet with bleed and marks. */
export async function withBleedAndMarks(art: Uint8Array,
  paperHex: string): Promise<Buffer> {
  const src = await PDFDocument.load(art);
  const out = await PDFDocument.create();
  const b = BLEED_MM * MM, s = SLUG_MM * MM;
  for (const [i, pg] of src.getPages().entries()) {
    const { width: w, height: h } = pg.getSize();
    const emb = await out.embedPage(src.getPage(i));
    const sheet = out.addPage([w + 2 * s, h + 2 * s]);
    sheet.drawRectangle({ x: s - b, y: s - b, width: w + 2 * b,
      height: h + 2 * b, color: rgb(channel(paperHex, 1),
        channel(paperHex, 3), channel(paperHex, 5)) });
    sheet.drawPage(emb, { x: s, y: s });
    sheet.setTrimBox(s, s, w, h);
    sheet.setBleedBox(s - b, s - b, w + 2 * b, h + 2 * b);
    cropMarks(sheet, s, w, h);
  }
  return Buffer.from(await out.save());
}

function cropMarks(sheet: ReturnType<PDFDocument["addPage"]>, s: number,
  w: number, h: number): void {
  const gap = BLEED_MM * MM + 1, len = s - gap - 1;
  const line = (x1: number, y1: number, x2: number, y2: number) =>
    sheet.drawLine({ start: { x: x1, y: y1 }, end: { x: x2, y: y2 },
      thickness: 0.25, color: rgb(0, 0, 0) });
  for (const x of [s, s + w]) for (const y of [s, s + h]) {
    const dx = x === s ? -1 : 1, dy = y === s ? -1 : 1;
    line(x + dx * gap, y, x + dx * (gap + len), y);
    line(x, y + dy * gap, x, y + dy * (gap + len));
  }
}
