// A one-page vector PDF: filled paths in RGB, no text, no image.
import { type Cmd } from "./geometry";
import { hexToRgb } from "./colour";
import type { Layer } from "./raster";

const f = (v: number) => (Math.round(v * 1000) / 1000).toString();

/** PDF path operators of outlines (used by other packages' PDFs). */
export function pathOps(cmds: Cmd[]): string {
  let x = 0, y = 0;
  const out: string[] = [];
  for (const c of cmds) {
    if (c.t === "M") out.push(`${f(c.x)} ${f(c.y)} m`);
    else if (c.t === "L") out.push(`${f(c.x)} ${f(c.y)} l`);
    else if (c.t === "Z") { out.push("h"); continue; }
    else if (c.t === "Q") {
      const a = [x + (2 / 3) * (c.x1 - x), y + (2 / 3) * (c.y1 - y),
        c.x + (2 / 3) * (c.x1 - c.x), c.y + (2 / 3) * (c.y1 - c.y)];
      out.push(`${a.map(f).join(" ")} ${f(c.x)} ${f(c.y)} c`);
    } else {
      out.push(`${f(c.x1)} ${f(c.y1)} ${f(c.x2)} ${f(c.y2)} ` +
        `${f(c.x)} ${f(c.y)} c`);
    }
    x = c.x; y = c.y;
  }
  return out.join("\n");
}

export function lockupPdf(layers: Layer[], w: number, h: number,
  ground?: string): Buffer {
  const k = 200 / w, W = 200, H = h * k;
  const body: string[] = [`${f(k)} 0 0 ${f(-k)} 0 ${f(H)} cm`];
  if (ground) {
    const [r, g, b] = hexToRgb(ground).map((v) => v / 255);
    body.push(`${f(r!)} ${f(g!)} ${f(b!)} rg 0 0 ${f(w)} ${f(h)} re f`);
  }
  for (const l of layers) {
    const [r, g, b] = hexToRgb(l.hex).map((v) => v / 255);
    body.push(`${f(r!)} ${f(g!)} ${f(b!)} rg\n${pathOps(l.cmds)}\nf`);
  }
  const stream = body.join("\n");
  const objs = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(W)} ${f(H)}] ` +
      "/Contents 4 0 R /Resources << >> >>",
    `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\n` +
      "endstream",
  ];
  let out = "%PDF-1.4\n";
  const offs: number[] = [];
  objs.forEach((o, i) => {
    offs.push(Buffer.byteLength(out));
    out += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = Buffer.byteLength(out);
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` +
    offs.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("") +
    `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\n` +
    `startxref\n${xref}\n%%EOF\n`;
  return Buffer.from(out, "latin1");
}
