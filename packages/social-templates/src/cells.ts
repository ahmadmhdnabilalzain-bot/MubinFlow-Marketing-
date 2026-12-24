// The listing's cell row: a body written as two to four values split
// by "|" or "·" (for example "3 beds | 4 baths | 1,850 sq ft | 2 cars")
// becomes cells of words. No object is drawn beside them (5bd).
// Any other body stays a plain line, so no copy is ever dropped: a
// sentence split by "·" is prose, so every part must be short (at most
// four words) for the row to become cells.
import { esc } from "./fit";

const MAX_CELLS = 4, MAX_WORDS = 4;
const short = (p: string): boolean =>
  p.trim().split(/\s+/).length <= MAX_WORDS;

/** `cells` is the row's markup, `plain` the body when it is no row. */
export function cellsOf(body: string, digits: (s: string) => string):
{ cells: string; plain: string } {
  const parts = body.split(/\s*[|·]\s*/).filter(Boolean);
  if (parts.length < 2 || parts.length > MAX_CELLS
    || !parts.every(short)) {
    return { cells: "", plain: esc(digits(body)) };
  }
  const cells = parts.map((p) => `<span class="cell">`
    + `<span>${esc(digits(p))}</span></span>`).join("");
  return { cells, plain: "" };
}
