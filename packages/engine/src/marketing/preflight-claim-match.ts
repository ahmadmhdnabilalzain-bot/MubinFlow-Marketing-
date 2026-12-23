// Whether a substantiation record is about a claim. The record holds
// the exact wording it supports; a claim is cleared only when what its
// clause says (the thing, the scope, the figure) is in that wording, in
// the same order. Words that carry none of the claim are set aside.
import { marketingArabicNormalise } from "./arabic-normalise";

const FILLER = new Set(["the", "a", "an", "our", "your", "we", "you", "us",
  "is", "are", "was", "be", "it", "its", "this", "that", "come", "try",
  "visit", "order", "today", "now", "get", "enjoy", "with", "for", "at",
  "to", "of", "in", "on", "and", "or", "في", "من", "علي", "نحن", "لدينا",
  "هو", "هي", "اليوم", "الان", "جرب", "جربوا", "زوروا", "اطلب", "و"]);

// A full stop or comma between digits belongs to the figure.
const SENTENCE = /[!?؟\n;؛|#]+|\.(?!\d)|(?<!\d)\./u;
const PART = /[,،:]+(?!\d{3})|\s[-–—]\s/u;

function content(normalised: string): string[] {
  return normalised.replace(/\bper ?cent\b/g, "%").split(" ")
    .filter((w) => w !== "" && !FILLER.has(w))
    .map((w) => w.length > 3 ? w.replace(/^ال/u, "") : w);
}

const holds = (all: readonly string[], part: readonly string[]) =>
  all.some((_w, i) => part.every((p, k) => all[i + k] === p));

/** The clauses that say the claim. A clause that is nothing but the
 * claim word names no thing, so its whole sentence is read. */
function clausesOf(raw: string, claim: readonly string[]): string[][] {
  const out: string[][] = [];
  for (const sentence of raw.split(SENTENCE)) {
    for (const part of sentence.split(PART)) {
      const words = content(marketingArabicNormalise(part));
      if (!holds(words, claim)) continue;
      out.push(words.length > claim.length ? words
        : content(marketingArabicNormalise(sentence)));
    }
  }
  return out;
}

/** True when the wording supports every clause of `raw` that makes the
 * claim `excerpt` (a hit, as the comparable text writes it). */
export function marketingClaimSupported(raw: string, excerpt: string,
  wording: string): boolean {
  const said = content(marketingArabicNormalise(wording));
  const claim = content(excerpt);
  const clauses = clausesOf(raw, claim);
  return clauses.length > 0 && clauses.every((c) => holds(said, c));
}
