// Print output, step 2: a one-page PDF with bleed and trim marks.
// Rules used (read 2026-12-10): the TrimBox is the finished size and the
// BleedBox the trim plus bleed (PDF 1.7, section 14.11.2); 3 mm bleed
// is the usual ask; marks sit outside the bleed with a gap of at least
// 3 mm so they are never printed on the product (ISO 12647-style
// practice, here our own default). Marks are drawn in registration
// colour: 100% of every ink, which is not counted as artwork ink.
import { deflateSync } from "node:zlib";
import { PrintRefused } from "./print-run";

export const MM = 72 / 25.4;
const f = (v: number) => (Math.round(v * 1000) / 1000).toString();

export interface PrintImage {
  /** 8-bit RGB, row by row, top row first. */
  rgb: Buffer;
  pxW: number;
  pxH: number;
  /** Placed position and size in mm, from the trim's lower left. */
  x: number; y: number; w: number; h: number;
}

export interface PrintJob {
  trimW: number;  // mm
  trimH: number;
  bleed: number;  // mm, 0 for none
  marks: boolean;
  /** PDF drawing operators in points, origin at the trim's lower left. */
  art: string;
  images: PrintImage[];
}

export interface PageGeometry {
  slug: number;   // mm from trim edge to media edge
  media: [number, number];
  trim: [number, number, number, number]; // points
  bleed: [number, number, number, number];
}

export function geometry(j: PrintJob): PageGeometry {
  if (j.trimW <= 0 || j.trimH <= 0) throw new PrintRefused("no trim size");
  if (j.bleed < 0 || j.bleed > 10) {
    throw new PrintRefused(`bleed ${j.bleed} mm is not between 0 and 10`);
  }
  const slug = j.marks ? j.bleed + 3 + 6 : j.bleed;
  const o = slug * MM, b = j.bleed * MM;
  const tw = j.trimW * MM, th = j.trimH * MM;
  return {
    slug, media: [tw + 2 * o, th + 2 * o],
    trim: [o, o, o + tw, o + th],
    bleed: [o - b, o - b, o + tw + b, o + th + b],
  };
}

/** Trim marks: two short lines at each corner, clear of the bleed. */
export function markOps(j: PrintJob): string {
  const g = geometry(j);
  const [x0, y0, x1, y1] = g.trim;
  const gap = (j.bleed + 3) * MM, len = 5 * MM;
  const ops = ["1 1 1 1 K 0.25 w"];
  for (const [x, sx] of [[x0, -1], [x1, 1]] as const) {
    for (const [y, sy] of [[y0, -1], [y1, 1]] as const) {
      ops.push(`${f(x + sx * gap)} ${f(y)} m ` +
        `${f(x + sx * (gap + len))} ${f(y)} l S`);
      ops.push(`${f(x)} ${f(y + sy * gap)} m ` +
        `${f(x)} ${f(y + sy * (gap + len))} l S`);
    }
  }
  return ops.join("\n");
}

/** The whole PDF, in RGB, ready for conversion. */
export function buildPage(j: PrintJob): Buffer {
  const g = geometry(j);
  const o = g.slug * MM;
  const body = [`q 1 0 0 1 ${f(o)} ${f(o)} cm`, j.art];
  const xobj: string[] = [];
  j.images.forEach((im, i) => {
    if (im.rgb.length !== im.pxW * im.pxH * 3) {
      throw new PrintRefused(`image ${i} has the wrong byte count`);
    }
    xobj.push(`/Im${i} ${6 + i} 0 R`);
    body.push(`q ${f(im.w * MM)} 0 0 ${f(im.h * MM)} ` +
      `${f(im.x * MM)} ${f(im.y * MM)} cm /Im${i} Do Q`);
  });
  body.push("Q");
  if (j.marks) body.push(markOps(j));
  const stream = body.join("\n");
  const box = (b: number[]) => `[${b.map(f).join(" ")}]`;
  const objs: (string | Buffer)[] = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${f(g.media[0])} ` +
      `${f(g.media[1])}] /TrimBox ${box(g.trim)} /BleedBox ` +
      `${box(g.bleed)} /Contents 4 0 R /Resources << /XObject ` +
      `<< ${xobj.join(" ")} >> >> >>`,
    `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\n` +
      "endstream",
    "<< /Producer (MubinFlow brand-kit print) >>",
  ];
  j.images.forEach((im) => {
    const z = deflateSync(im.rgb);
    objs.push(Buffer.concat([Buffer.from(
      `<< /Type /XObject /Subtype /Image /Width ${im.pxW} /Height ` +
      `${im.pxH} /ColorSpace /DeviceRGB /BitsPerComponent 8 ` +
      `/Filter /FlateDecode /Length ${z.length} >>\nstream\n`), z,
    Buffer.from("\nendstream")]));
  });
  const parts: Buffer[] = [Buffer.from("%PDF-1.4\n")];
  const offs: number[] = [];
  let at = parts[0]!.length;
  objs.forEach((ob, i) => {
    const b = Buffer.concat([Buffer.from(`${i + 1} 0 obj\n`),
      Buffer.isBuffer(ob) ? ob : Buffer.from(ob),
      Buffer.from("\nendobj\n")]);
    offs.push(at); at += b.length; parts.push(b);
  });
  const x = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` +
    offs.map((v) => `${String(v).padStart(10, "0")} 00000 n \n`).join("") +
    `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R /Info 5 0 R >>\n` +
    `startxref\n${at}\n%%EOF\n`;
  parts.push(Buffer.from(x));
  return Buffer.concat(parts);
}
