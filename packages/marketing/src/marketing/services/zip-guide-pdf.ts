// One HTML document to PDF bytes, with the engine that already writes
// the business kit's PDFs (it shapes Arabic and sets bidirectional
// text itself) and the registry's own font files, never system fonts.
// The same input makes the same bytes.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const FONTS = ["Inter-Regular.otf", "Inter-Bold.otf",
  "NotoSansArabic-Regular.ttf", "NotoSansArabic-Bold.ttf"];

export async function marketingHtmlPdf(html: string, title: string):
  Promise<Buffer> {
  // loaded when a PDF is made: a native addon no page needs at load
  const { render } = await import("takumi-pdf");
  const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "..",
    "..", "..", "brand-kit", "fonts");
  const bytes = await render(html, { size: "a4", margin: 48,
    fonts: FONTS.map((f) => ({ data: readFileSync(join(dir, f)) })),
    metadata: { title, creator: "MubinFlow - Marketing" } });
  return Buffer.from(bytes);
}
