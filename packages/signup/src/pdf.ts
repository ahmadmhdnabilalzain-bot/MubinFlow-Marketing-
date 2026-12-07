// A PDF built by code: one font, plain lines, as many pages as the
// lines need. Only Latin text is set; a character outside it is
// shown as "?". The file claims nothing about any rule.
const PER_PAGE = 46;

const clean = (s: string) => s.replace(/[^\x20-\x7e]/g, "?")
  .replace(/[\\()]/g, (c) => `\\${c}`);

function pageStream(lines: string[]): string {
  const rows = lines.map((l, i) => `${i ? "T* " : ""}(${clean(l)}) Tj`);
  return `BT /F1 10 Tf 14 TL 50 790 Td ${rows.join(" ")} ET`;
}

/** The bytes of a PDF of these lines. */
export function buildPdf(lines: string[]): Uint8Array {
  const chunks: string[][] = [];
  for (let i = 0; i < lines.length; i += PER_PAGE) {
    chunks.push(lines.slice(i, i + PER_PAGE));
  }
  if (chunks.length === 0) chunks.push([""]);
  const n = chunks.length;
  const objs: string[] = ["<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Kids [${chunks.map((_, i) => `${4 + i * 2} 0 R`)
      .join(" ")}] /Count ${n} >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"];
  chunks.forEach((c, i) => {
    const s = pageStream(c);
    objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] `
      + `/Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + i * 2} 0 R >>`,
    `<< /Length ${s.length} >>\nstream\n${s}\nendstream`);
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
  return new TextEncoder().encode(out);
}
