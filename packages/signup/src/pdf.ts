// An invoice as a PDF built by code, in English and Arabic. Text is
// shaped by the brand kit's route (fontkit: joins, marks, direction)
// and drawn as filled outlines of two OFL fonts, so no font file
// travels in the PDF and nothing depends on the reader's fonts. Each
// row has an English label, a value and an Arabic label set right to
// left at the right edge. A value that is itself Arabic is shaped by
// the Arabic font; mixed text in one value is not reordered.
import { pathOps, place, shape, type Cmd } from "@payroll/marketing-brand-kit";
import type { Row } from "./invoice";

const W = 595, H = 842;
const LEFT = 40, RIGHT = 555, TOP = 60, STEP = 22, SIZE = 9;
const COLS = { en: [LEFT, 195], value: [205, 395],
  ar: [405, RIGHT] } as const;
const PER_PAGE = Math.floor((H - TOP - 60) / STEP);
const LATIN = "inter-bold", ARABIC = "noto-sans-arabic-bold";
const ARABIC_CHARS = /[؀-ۿ]/;

type Col = readonly [number, number];

/** The outlines of one text in its column, shrunk to fit; `right`
 * sets it against the column's right edge. */
function setText(text: string, col: Col, y: number, right: boolean):
Cmd[] {
  const s = shape(ARABIC_CHARS.test(text) ? ARABIC : LATIN, text);
  const k = Math.min(SIZE / s.upm, (col[1] - col[0]) / s.advance);
  const x = right ? col[1] - s.advance * k : col[0];
  return place(s.cmds, k, x, y);
}

function rowCmds(r: Row, y: number): Cmd[] {
  const en: Col = r.wide ? [COLS.en[0], COLS.value[1]] : COLS.en;
  return [...setText(r.en, en, y, false),
    ...(r.value ? setText(r.value, COLS.value, y, false) : []),
    ...setText(r.ar, COLS.ar, y, true)];
}

const f = (n: number) => String(Math.round(n * 100) / 100);

function pageBody(rows: Row[]): string {
  const paths = rows.map((r, i) => pathOps(rowCmds(r, TOP + i * STEP)));
  return `1 0 0 -1 0 ${H} cm 0 g\n${paths.map((p) => `${p}\nf`)
    .join("\n")}`;
}

/** The bytes of a PDF of these rows. */
export function buildPdf(rows: Row[]): Uint8Array {
  const pages: Row[][] = [];
  for (let i = 0; i < rows.length; i += PER_PAGE) {
    pages.push(rows.slice(i, i + PER_PAGE));
  }
  if (pages.length === 0) pages.push([]);
  const objs: string[] = ["<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Kids [${pages.map((_, i) => `${3 + i * 2} 0 R`)
      .join(" ")}] /Count ${pages.length} >>`];
  pages.forEach((p, i) => {
    const body = pageBody(p);
    objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(W)} `
      + `${f(H)}] /Contents ${4 + i * 2} 0 R /Resources << >> >>`,
    `<< /Length ${body.length} >>\nstream\n${body}\nendstream`);
  });
  let out = "%PDF-1.4\n";
  const at: number[] = [];
  objs.forEach((o, i) => {
    at.push(out.length);
    out += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const x = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`
    + at.map((a) => `${String(a).padStart(10, "0")} 00000 n \n`).join("")
    + `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\n`
    + `startxref\n${x}\n%%EOF\n`;
  return Buffer.from(out, "latin1");
}
