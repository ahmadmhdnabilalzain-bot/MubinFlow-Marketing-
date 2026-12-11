// PDF/X-4 beside the existing PDF/X-3: the same Ghostscript call as a
// separate program, with the X-4 version mark and PDF 1.6, which allows
// transparency. An output intent with the profile inside is required
// and is written the same way. "Marked PDF/X-4 by Ghostscript": no
// validator has passed it and no claim of compliance is made; read
// ISO 15930 before saying more. `-dPDFX=4` is the switch the Ghostscript
// documentation names for X-4; it was not run in the session that wrote
// this (no gs there), so the gs test is skipped where gs is missing.
// https://ghostscript.readthedocs.io/en/latest/VectorDevices.html
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Check } from "./checks";
import { buildPage } from "./print-page";
import { MM } from "./print-page";
import type { PrintProfile } from "./print-profile";
import { withGs } from "./print-run";
import { pathOps } from "./pdf";
import { mapPoints } from "./geometry";
import { hexToRgb } from "./colour";
import type { Layer } from "./raster";

const ps = (s: string) =>
  "(" + s.replace(/[\\()]/g, (c) => "\\" + c) + ")";

export function defFileX4(title: string, p: PrintProfile): string {
  return `%!
[ /GTS_PDFXVersion (PDF/X-4) /Title ${ps(title)}
  /Trapped /False /DOCINFO pdfmark
[/_objdef {icc} /type /stream /OBJ pdfmark
[{icc} << /N 4 >> /PUT pdfmark
[{icc} (profile.icc) (r) file /PUT pdfmark
[/_objdef {oi} /type /dict /OBJ pdfmark
[{oi} << /Type /OutputIntent /S /GTS_PDFX
  /OutputCondition ${ps(p.name)}
  /OutputConditionIdentifier ${ps(p.id)}
  /Info ${ps(p.name)}
  /RegistryName (http://www.color.org)
  /DestOutputProfile {icc} >> /PUT pdfmark
[{Catalog} << /OutputIntents [ {oi} ] >> /PUT pdfmark
`;
}

/** Convert any RGB or CMYK PDF to a CMYK PDF marked PDF/X-4. */
export function toPdfX4(pdf: Buffer, title: string,
  p: PrintProfile): Buffer {
  return withGs((dir, run) => {
    writeFileSync(join(dir, "in.pdf"), pdf);
    writeFileSync(join(dir, "def.ps"), defFileX4(title, p));
    copyFileSync(p.file, join(dir, "profile.icc"));
    run(["-sDEVICE=pdfwrite", "-dPDFX=4", "-dCompatibilityLevel=1.6",
      "-sColorConversionStrategy=CMYK", "-dProcessColorModel=/DeviceCMYK",
      "-sOutputICCProfile=profile.icc", "-dPDFSETTINGS=/prepress",
      "-dNOSAFER", "-sOutputFile=out.pdf", "def.ps", "in.pdf"]);
    return readFileSync(join(dir, "out.pdf"));
  });
}

/** The logo as one print page: `widthMm` wide, no bleed, no marks. */
export function logoPage(layers: Layer[], w: number, h: number,
  widthMm: number): Buffer {
  const k = (widthMm * MM) / w, H = h * k;
  const art = layers.map((l) => {
    const [r, g, b] = hexToRgb(l.hex).map((v) => v / 255);
    const cmds = mapPoints(l.cmds, (x, y) => [x * k, H - y * k]);
    return `${r} ${g} ${b} rg\n${pathOps(cmds)}\nf`;
  }).join("\n");
  return buildPage({ trimW: widthMm, trimH: H / MM, bleed: 0,
    marks: false, art, images: [] });
}

/** Marks, output intent and boxes of the finished X-4 file. */
export function structureCheckX4(file: string, pdf: Buffer): Check {
  const t = pdf.toString("latin1"), bad: string[] = [];
  if (!t.includes("PDF/X-4")) bad.push("not marked PDF/X-4");
  if (!/\/OutputIntents/.test(t)) bad.push("no output intent");
  if (!/\/DestOutputProfile/.test(t)) bad.push("no profile in the intent");
  if (!/\/TrimBox/.test(t)) bad.push("no TrimBox");
  if (/\/DeviceRGB/.test(t)) bad.push("RGB colour is still in the file");
  return { name: "pdf-x4-structure", ok: bad.length === 0,
    detail: bad.length ? bad.map((b) => `${file}: ${b}`) :
      [`${file}: marked PDF/X-4, intent and boxes present`] };
}
