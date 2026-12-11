// A PDF into plain text, page by page, with pdfjs. No script of the
// document is run; the page count is capped.
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

const MAX_PAGES = 200;

/** Text of a PDF, and its title if it has one. */
export async function pdfText(bytes: Uint8Array):
  Promise<{ title: string; text: string; pages: number }> {
  const task = getDocument({ data: new Uint8Array(bytes),
    useSystemFonts: false, verbosity: 0 });
  const doc = await task.promise;
  const out: string[] = [];
  const n = Math.min(doc.numPages, MAX_PAGES);
  for (let i = 1; i <= n; i++) {
    const page = await doc.getPage(i);
    const c = await page.getTextContent();
    out.push(c.items.map((t) => ("str" in t ? t.str
      + ("hasEOL" in t && t.hasEOL ? "\n" : " ") : "")).join("")
      .replace(/[ \t]+\n/g, "\n").trim());
  }
  const info = (await doc.getMetadata().catch(() => null))?.info as
    { Title?: string } | undefined;
  const pages = doc.numPages;
  await task.destroy();
  return { title: info?.Title ?? "", pages,
    text: out.join("\n\n") };
}
