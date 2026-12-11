// Print output, step 3: CMYK conversion with a named profile and
// PDF/X-3 marking. We write our own definition file from the
// documented pdfmark keys (Ghostscript's PDFX_def.ps sample shows the
// keys; nothing is copied). PDF/X-3:2002 needs: GTS_PDFXVersion in the
// Info dictionary, an OutputIntent with the profile inside, a TrimBox
// or ArtBox on every page, only Gray/CMYK colour, no transparency.
// Read 2026-12-10:
// https://ghostscript.readthedocs.io/en/latest/VectorDevices.html
// This is "marked PDF/X-3 by Ghostscript"; we do not claim a validator
// has passed it.
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildPage, type PrintJob } from "./print-page";
import type { PrintProfile } from "./print-profile";
import { withGs } from "./print-run";

const ps = (s: string) =>
  "(" + s.replace(/[\\()]/g, (c) => "\\" + c) + ")";

function defFile(title: string, p: PrintProfile): string {
  return `%!
[ /GTS_PDFXVersion (PDF/X-3:2002) /Title ${ps(title)}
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

/** Convert any RGB or CMYK PDF to a CMYK, PDF/X-3 marked PDF. */
export function toPdfX(pdf: Buffer, title: string,
  p: PrintProfile): Buffer {
  return withGs((dir, run) => {
    writeFileSync(join(dir, "in.pdf"), pdf);
    writeFileSync(join(dir, "def.ps"), defFile(title, p));
    copyFileSync(p.file, join(dir, "profile.icc"));
    run(["-sDEVICE=pdfwrite", "-dPDFX=true", "-dCompatibilityLevel=1.3",
      "-sColorConversionStrategy=CMYK", "-dProcessColorModel=/DeviceCMYK",
      "-sOutputICCProfile=profile.icc", "-dPDFSETTINGS=/prepress",
      "-dNOSAFER", "-sOutputFile=out.pdf", "def.ps", "in.pdf"]);
    return readFileSync(join(dir, "out.pdf"));
  });
}

/** One call: art and marks in, PDF/X-3 CMYK out. */
export function makePrintPdf(job: PrintJob, title: string,
  p: PrintProfile): Buffer {
  return toPdfX(buildPage(job), title, p);
}
