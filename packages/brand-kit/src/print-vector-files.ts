// The vector print PDFs as kit files, each read back and checked.
import { PDFDocument, PDFName, type PDFRawStream, decodePDFRawStream }
  from "pdf-lib";
import type { Check } from "./checks";
import type { Made } from "./kit-files";
import type { Lockup } from "./lockups";
import { type VectorPdf, lockupPrintPdf } from "./print-vector";
import type { Identity } from "./types";

/** Text of every page's content stream, in page order. */
export async function pageStreams(bytes: Buffer): Promise<string[]> {
  const doc = await PDFDocument.load(bytes);
  return doc.getPages().map((p) => {
    const s = p.node.context.lookup(p.node.get(PDFName.of("Contents")));
    const raw = s as PDFRawStream;
    return Buffer.from(decodePDFRawStream(raw).decode()).toString("latin1");
  });
}

export async function vectorCheck(file: string, v: VectorPdf):
  Promise<Check> {
  const bad: string[] = [];
  const t = v.bytes.toString("latin1");
  const doc = await PDFDocument.load(v.bytes);
  if (doc.getPageCount() !== v.pages.length) bad.push("page count");
  if (/\/Font\b|\/FontFile|\/Type\s*\/Font/.test(t)) {
    bad.push("a font object is in the file");
  }
  if (/\/OutputIntents|GTS_PDFX/.test(t)) bad.push("claims PDF/X");
  const streams = await pageStreams(v.bytes);
  streams.forEach((s, i) => {
    if (/\b(rg|RG|g|G)\n|\b(rg|RG)\s/.test(s)) {
      bad.push(`page ${i + 1} sets RGB or grey colour`);
    }
    if (!/ k\n/.test(s) && !/ scn\n/.test(s)) {
      bad.push(`page ${i + 1} sets no CMYK or spot colour`);
    }
  });
  return { name: "print-vector", ok: bad.length === 0,
    detail: bad.length ? bad.map((b) => `${file}: ${b}`) :
      [`${file}: ${v.pages.length} pages, CMYK, outlines, no font`] };
}

export async function vectorPrintFiles(id: Identity, lks: Lockup[]):
  Promise<Made[]> {
  const out: Made[] = [];
  for (const lk of lks) {
    const v = await lockupPrintPdf(id, lk);
    const path = `print/${id.slug}-${lk.name}-vector.pdf`;
    out.push({ path, bytes: v.bytes, checks: [await vectorCheck(path, v)] });
  }
  return out;
}
