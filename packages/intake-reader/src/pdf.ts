// A PDF as pages: the text of each page where it has text, and for a
// page that is a picture (a scan) a one-page PDF to be seen. Text is
// never guessed from a picture here; seeing is the model's work.
import { PDFDocument } from "pdf-lib";
import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import { orderItems, type Item } from "./order";
import type { PagePlan, Plan, ReaderLimits } from "./types";

/** Fewer letters and digits than this: the page is a picture. */
const MIN_CHARS = 20;
const chars = (s: string) => s.match(/[\p{L}\p{N}]/gu)?.length ?? 0;

type TextItem = { str: string; transform: number[]; width: number };

async function pageTexts(bytes: Uint8Array, max: number):
Promise<{ total: number; texts: string[] } | null> {
  const task = pdfjs.getDocument({ data: new Uint8Array(bytes),
    isEvalSupported: false, useSystemFonts: false, verbosity: 0,
    disableFontFace: true });
  try {
    const doc = await task.promise;
    const texts: string[] = [];
    for (let n = 1; n <= Math.min(doc.numPages, max); n++) {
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
    const total = doc.numPages;
    await task.destroy();
    return { total, texts };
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
export async function pdfPlan(bytes: Uint8Array, lim: ReaderLimits):
Promise<Plan | null> {
  const got = await pageTexts(bytes, lim.maxPages);
  if (!got) return null;
  const pages: PagePlan[] = [];
  for (let i = 0; i < got.texts.length; i++) {
    const text = got.texts[i] ?? "";
    if (chars(text) >= MIN_CHARS) { pages.push({ n: i + 1, text }); continue; }
    const one = await onePage(bytes, i);
    pages.push(one ? { n: i + 1, text: "", see: {
      mediaType: "application/pdf", data: one } } : { n: i + 1, text });
  }
  const leftOut = got.total > lim.maxPages
    ? [rangeNote(lim.maxPages + 1, got.total)] : [];
  return { kind: "pdf", pages, leftOut };
}

/** The sentence for pages left out by the page limit. */
export function rangeNote(from: number, to: number): string {
  return from === to ? `page ${from} was not read: page limit`
    : `pages ${from} to ${to} were not read: page limit`;
}
