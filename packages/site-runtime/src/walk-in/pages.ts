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
body{margin:0;background:${s.colours.ink};color:${s.colours.paper};
font-family:system-ui,sans-serif}
img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;
object-position:0 0}
main>*:not(img){margin:6vh 7vw}
a{color:${s.colours.paper}}
a:hover{color:${s.colours.accent}}</style></head><body><main>
${body}
</main></body></html>
`;

/** A trial's stand-in for a product page: the screen the visitor walked
 * through, and no words of its own. */
export const stubPage = (s: WalkInSpec, l: WalkInLeaf): string =>
  frame(s, l.name, `<img data-walk-screen decoding="sync"
src="${esc(l.screen.file)}" alt="The ${esc(l.name)} screen">
<h1>${esc(l.name)}</h1>
${SECTIONS.map((n) =>
    `<section data-section="${n}"><p>${UNWRITTEN}</p></section>`)
    .join("\n")}
<p><a data-walk-back href="index.html#${l.id}">Back to all systems</a></p>`);

/** A trial's stand-in for any other page the actions lead to. */
export const stubLink = (s: WalkInSpec, label: string): string =>
  frame(s, label, `<h1>${esc(label)}</h1><p>${UNWRITTEN}</p>
<p><a href="index.html">Back to all systems</a></p>`);
