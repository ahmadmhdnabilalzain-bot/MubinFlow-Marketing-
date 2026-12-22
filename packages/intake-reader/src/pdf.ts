// A PDF as pages: the text of each page where it has text, and for a
// page that is a picture (a scan) a one-page PDF to be seen. Text is
// never guessed from a picture here; seeing is the model's work.
import { PDFDocument } from "pdf-lib";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import { orderItems, type Item } from "./order";
import type { PagePlan, Plan } from "./types";

/** Fewer letters and digits than this: the page is a picture. */
const MIN_CHARS = 20;
const chars = (s: string) => s.match(/[\p{L}\p{N}]/gu)?.length ?? 0;

type TextItem = { str: string; transform: number[]; width: number };

async function pageTexts(bytes: Uint8Array):
Promise<string[] | null> {
  const task = pdfjs.getDocument({ data: new Uint8Array(bytes),
    isEvalSupported: false, useSystemFonts: false, verbosity: 0,
    disableFontFace: true });
  try {
    const doc = await task.promise;
    const texts: string[] = [];
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n);
      const c = await page.getTextContent();
      const items: Item[] = (c.items as unknown[]).filter((i) =>
        typeof (i as TextItem).str === "string").map((i) => {
        const t = i as TextItem;
        return { str: t.str, x: t.transform[4] ?? 0,
          y: t.transform[5] ?? 0, w: t.width };
      });
      texts.push(orderItems(items).join("\n"));
    }
    await task.destroy();
    return texts;
  } catch {
    await task.destroy().catch(() => undefined);
    return null;
  }
}

async function onePage(bytes: Uint8Array, index: number):
Promise<Uint8Array | null> {
  try {
    const src = await PDFDocument.load(bytes, { ignoreEncryption: false,
      updateMetadata: false });
    const out = await PDFDocument.create();
    const [p] = await out.copyPages(src, [index]);
    if (!p) return null;
    out.addPage(p);
    return await out.save();
  } catch { return null; }
}

/** A PDF's pages; null if it cannot be opened at all. */
export async function pdfPlan(bytes: Uint8Array): Promise<Plan | null> {
  const texts = await pageTexts(bytes);
  if (!texts) return null;
  const pages: PagePlan[] = [];
  for (const [i, text] of texts.entries()) {
    if (chars(text) >= MIN_CHARS) { pages.push({ n: i + 1, text }); continue; }
    const one = await onePage(bytes, i);
    pages.push(one ? { n: i + 1, text: "", see: {
      mediaType: "application/pdf", data: one } } : { n: i + 1, text });
  }
  return { kind: "pdf", pages, leftOut: [] };
}
