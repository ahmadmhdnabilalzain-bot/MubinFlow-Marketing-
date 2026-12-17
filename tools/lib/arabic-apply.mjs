// Puts the writer's corrected Arabic back into the source file that
// holds it (LEDGER 4me). The old text is found even when the source
// splits it into pieces joined by `+`; the new text is written the same
// way, each piece short enough for the 80-character line.
import fs from "node:fs";

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const GLUE = '(?:"\\s*\\+\\s*"|\\\\n)?';

/** A pattern for the quoted string whose value is `text`, allowing a
 * split between any two characters. */
export function sourcePattern(text) {
  const body = [...text].map((c) => esc(c === '"' ? '\\"' : c))
    .join(GLUE);
  return new RegExp(`"${body}"`, "gu");
}

const lit = (s) => `"${s.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;

/** The literal for `text` starting at `col`, as pieces joined by +. */
export function literal(text, col, max = 80) {
  const room = max - col - 6;
  const words = text.split(/(?<= )/u);
  const parts = [];
  let cur = "";
  for (const w of words) {
    if (cur && [...(cur + w)].length > room) { parts.push(cur); cur = ""; }
    cur += w;
  }
  parts.push(cur);
  return parts.map(lit).join(`\n${" ".repeat(Math.max(col - 2, 0))}+ `);
}

/** Replaces `oldAr` by `newAr` in one file; refuses when the old text
 * is not there exactly once. Returns true when it changed. */
export function applyChange(file, oldAr, newAr) {
  const src = fs.readFileSync(file, "utf8");
  const hits = [...src.matchAll(sourcePattern(oldAr))];
  if (hits.length !== 1) return false;
  const at = hits[0].index;
  const col = at - src.lastIndexOf("\n", at - 1) - 1;
  fs.writeFileSync(file, src.slice(0, at) + literal(newAr, col)
    + src.slice(at + hits[0][0].length));
  return true;
}

/** Tries each file; throws when the text is in none or in several. */
export function applyToFiles(files, oldAr, newAr) {
  const done = files.filter((f) => applyChange(f, oldAr, newAr));
  if (done.length !== 1) {
    throw new Error(`the old text is in ${done.length} of ${files.length}`
      + ` files: ${oldAr.slice(0, 40)}`);
  }
  return done[0];
}
