// Words and where they stand: a headline is looked for among a page's
// letters as whole words and whole figures. Pure, no browser.
import { MARK } from './really-changed.mjs';

// quotes and brackets beside a figure are no part of it
const ROUND = /[\p{Pi}\p{Pf}\p{Ps}\p{Pe}"']/gu;

// Arabic vowel marks and stretching; a hamza or madda on its letter is
// composed with it (NFC) before they are taken off
const UNSOUNDED = /[\u0640\u064B-\u065F\u0670]/g;

/** The words of a text: case, spaces, punctuation and Arabic vowel marks
 * do not count. */
export const wordsOf = (text) => String(text).normalize('NFC').toLowerCase()
  .replace(/\p{Cf}/gu, '').replace(UNSOUNDED, '').replace(ROUND, ' ')
  .replace(MARK, ' ').split(/\s+/).filter(Boolean);

const newLine = (a, b) => Math.abs((a.y + a.h / 2) - (b.y + b.h / 2))
  > Math.min(a.h, b.h) * 0.6;

/** Two letters of different pieces of mark-up that a reader sees apart:
 * another line, or a gap (words spaced by a margin, not by a space). */
function apart(a, b) {
  if (a.node === b.node) return false;
  if (newLine(a, b)) return true;
  return Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w)) > a.size * 0.12;
}

function tokensOf(glyphs) {
  const tokens = [[]];
  let last = null;
  // a space at a line's end has no width: it parts the words of two lines
  let folded = false;
  for (const g of glyphs) {
    if (/\s/.test(g.c)) {
      if (g.w <= 0) folded = true;
      else {
        tokens.push([]);
        last = null;
      }
      continue;
    }
    if (last && (apart(last, g) || (folded && newLine(last, g)))) {
      tokens.push([]);
    }
    tokens.at(-1).push(g);
    last = g;
    folded = false;
  }
  return tokens.filter((t) => t.length);
}

/** Every place `headline` stands among `glyphs`, each as its letters. */
export function placesOf(glyphs, headline) {
  const words = wordsOf(headline);
  if (!words.length) return [];
  const all = tokensOf(glyphs).flatMap((t) => wordsOf(t.map((g) => g.c)
    .join('')).map((word) => ({ word, glyphs: t })));
  return all.flatMap((_, i) => (words.every((w, j) => all[i + j]?.word === w)
    ? [all.slice(i, i + words.length).flatMap((x) => x.glyphs)] : []));
}
