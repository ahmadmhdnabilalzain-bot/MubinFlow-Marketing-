// llms-full.txt: the markdown twins of a site's pages in one file,
// after the llms.txt header. The same caution as llms.txt applies: no
// study shows it raises citations (see llms-txt.ts). The builder
// refuses a page whose text reads as an instruction to a model, and a
// page that leaves the site.
import { buildLlmsTxt, INSTRUCTION, type LlmsInput } from "./llms-txt";
import { toMarkdown } from "./twin";

export interface MarketingLlmsPage { url: string; html: string }

/** The file: the llms.txt text, then each page as markdown. */
export function marketingLlmsFull(i: LlmsInput,
  pages: MarketingLlmsPage[]): string {
  const host = new URL(i.site).host;
  const parts = [buildLlmsTxt(i).trimEnd()];
  for (const p of pages) {
    if (new URL(p.url, i.site).host !== host) {
      throw new Error(`page leaves the site: ${p.url}`);
    }
    const md = toMarkdown(p.html, new URL(p.url, i.site).href);
    if (INSTRUCTION.some((re) => re.test(md))) {
      throw new Error(`reads as an instruction to a model: ${p.url}`);
    }
    parts.push(`---\n\n${md.trim()}`);
  }
  return parts.join("\n\n") + "\n";
}
