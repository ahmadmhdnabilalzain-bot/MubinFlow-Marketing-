// Where a walk ends: each product's own full page. The words come from
// the order; this file only checks they are there, and, for a trial,
// stands in a page that says they are not.
import type { WalkInLeaf, WalkInSpec } from "./spec";

export const SECTIONS = ["what", "replaces", "does", "start", "action"];
export const UNWRITTEN = "words not written yet";

/** Why this HTML is not a full product page; empty when it is. */
export function pageFaults(html: string): string[] {
  const has = (re: RegExp) => re.test(html);
  return [
    ...(has(/<img\b[^>]*\bdata-walk-screen\b/) ? [] :
      ["its first picture is not the walked-in screen"]),
    ...SECTIONS.filter((n) => !has(new RegExp(`data-section="${n}"`)))
      .map((n) => `it has no section: ${n}`),
    ...(has(/<a\b[^>]*\bdata-walk-back\b/) ? [] :
      ["it has no way back to the opening"]),
    ...(html.includes(UNWRITTEN) ? ["its words are not written yet"] : []),
  ];
}

const esc = (s: string): string => s.replace(/[&<>"']/g,
  (c) => `&#${c.charCodeAt(0)};`);

const frame = (s: WalkInSpec, title: string, body: string): string =>
  `<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<style>@view-transition{navigation:auto}
::view-transition-group(root),::view-transition-old(root),
::view-transition-new(root){animation-duration:1ms}
body{margin:0;background:${s.colours.ink};color:${s.colours.paper};
font-family:system-ui,sans-serif}
img{display:block;width:100%;aspect-ratio:16/10;max-height:62vh;
object-fit:cover;object-position:0 0}
main>*:not(img){margin:6vh 7vw}
article{max-width:70ch;line-height:1.6}
h2{margin-top:2.2em}
table{border-collapse:collapse}
th,td{text-align:start;vertical-align:top;padding:.4em .8em .4em 0;
border-bottom:1px solid ${s.colours.slate}}
a{color:${s.colours.paper}}
a:hover{color:${s.colours.accent}}</style></head><body><main>
${body}
</main></body></html>
`;

/** A product's words as its order filed them: `english` is Markdown with
 * headings, paragraphs and lists. */
export interface PageWords {
  heading: string;
  english: string;
  ctaLabel: string;
}

/** The filed copy's words for a product, if it has any. Refuses a file
 * that is not the copy's shape. */
export function wordsFor(filed: unknown, product: string):
  PageWords | undefined {
  const pages = (filed as { pages?: unknown } | null)?.pages;
  if (!Array.isArray(pages)) throw new Error("walk-in: copy has no pages");
  const page = (pages as { name: string; en?: Partial<PageWords> }[])
    .find((p) => product.endsWith(p.name));
  if (!page) return undefined;
  const { heading, english, ctaLabel } = page.en ?? {};
  if (typeof heading !== "string" || typeof english !== "string" ||
    typeof ctaLabel !== "string") {
    throw new Error(`walk-in: the copy for ${page.name} is incomplete`);
  }
  return { heading, english, ctaLabel };
}

const row = (line: string, cell: "td" | "th"): string =>
  `<tr>${line.slice(2).split(" | ").map((c) =>
    `<${cell}>${esc(c)}</${cell}>`).join("")}</tr>`;

const table = ([head, ...rows]: string[]): string => `<table>
${row(head!, "th")}
${rows.map((l) => row(l, "td")).join("\n")}
</table>`;

const block = (text: string): string => {
  if (text.startsWith("# ")) return "";
  const head = /^(##+) (.*)$/.exec(text);
  if (head) {
    const n = head[1]!.length;
    return `<h${n}>${esc(head[2]!)}</h${n}>`;
  }
  if (!text.startsWith("- ")) return `<p>${esc(text)}</p>`;
  const lines = text.split("\n");
  if (lines.every((l) => l.includes(" | "))) return table(lines);
  const items = lines.map((l) => `<li>${esc(l.slice(2))}</li>`);
  return `<ul>\n${items.join("\n")}\n</ul>`;
};

const written = (w: PageWords, ask: string): string => `<article>
<h1>${esc(w.heading)}</h1>
${w.english.split(/\n{2,}/).map(block).filter(Boolean).join("\n")}
<p><a href="${esc(ask)}">${esc(w.ctaLabel)}</a></p>
</article>`;

const unwritten = (l: WalkInLeaf): string => `<h1>${esc(l.name)}</h1>
${SECTIONS.map((n) =>
  `<section data-section="${n}"><p>${UNWRITTEN}</p></section>`).join("\n")}`;

/** A trial's stand-in for a product page: the screen the visitor walked
 * through, then the product's filed words where there are any. */
export const stubPage = (s: WalkInSpec, l: WalkInLeaf,
  words?: PageWords): string =>
  frame(s, l.name, `<img data-walk-screen decoding="sync"
src="${esc(l.screen.file)}" alt="The ${esc(l.name)} screen">
${words ? written(words, s.links.at(-1)?.href ?? "index.html")
  : unwritten(l)}
<p><a data-walk-back href="index.html#${l.id}">Back to all systems</a></p>`);

/** A trial's stand-in for any other page the actions lead to. */
export const stubLink = (s: WalkInSpec, label: string): string =>
  frame(s, label, `<h1>${esc(label)}</h1><p>${UNWRITTEN}</p>
<p><a href="index.html">Back to all systems</a></p>`);
