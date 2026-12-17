// Display type for the card page, drawn in the kit's own faces: the
// glyphs are outlined (as the logo is), so the page carries no font
// file and no system face stands in for the client's type. Arabic is
// shaped before outlining, so joins and direction are right. Long names
// break between words into lines that fit.
import { shape } from "@payroll/marketing-brand-kit";
import { opsPath } from "./svg-path";
import { esc } from "./signature";

const ASC = 0.98, BOX = 1.5;       // em above the baseline, em in all

/** Advance of a text at `em` px in a face. */
export const widthOf = (face: string, text: string, em: number): number => {
  const s = shape(face, text);
  return (s.advance / s.upm) * em;
};

function line(face: string, text: string, em: number): string {
  const s = shape(face, text), h = Math.round(em * BOX);
  const w = Math.max(1, Math.ceil(s.advance));
  return `<svg viewBox="0 ${-Math.round(s.upm * ASC)} ${w} ` +
    `${Math.round(s.upm * BOX)}" width="${Math.round((w / s.upm) * em)}" ` +
    `height="${h}" aria-hidden="true" focusable="false"><path ` +
    `fill="currentColor" d="${opsPath(s.cmds)}"/></svg>`;
}

/** Greedy line breaks so each line fits `max` px at `em` px. */
export function breakLines(face: string, text: string, em: number,
  max: number): string[] {
  const out: string[] = [];
  let cur = "";
  for (const w of text.trim().split(/\s+/)) {
    const next = cur ? `${cur} ${w}` : w;
    if (cur && widthOf(face, next, em) > max) { out.push(cur); cur = w; }
    else cur = next;
  }
  return cur ? [...out, cur] : out;
}

/** The text as stacked outlined lines, named for a screen reader. */
export function drawn(face: string, text: string, em: number,
  max: number, tag: "h1" | "p" = "h1"): string {
  let size = em, lines = breakLines(face, text, size, max);
  while (lines.some((l) => widthOf(face, l, size) > max) && size > 22) {
    size -= 2;
    lines = breakLines(face, text, size, max);
  }
  return `<${tag} class="dn" aria-label="${esc(text)}">` +
    lines.map((l) => line(face, l, size)).join("") + `</${tag}>`;
}
