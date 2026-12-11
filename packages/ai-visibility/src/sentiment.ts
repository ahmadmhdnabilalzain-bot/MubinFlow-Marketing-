// A coarse sentiment for the sentences that name a brand: a small
// word list in English and Arabic with simple negation. It is a
// baseline that tells praise, warning and plain mention apart; it does
// not read irony, dialect or a long comparison. Use `neutral` when the
// words are few, and read the answers where it matters.
import type { Sentiment } from "./types";
import { fold } from "./text";

const POS_EN = ["best", "excellent", "great", "recommended", "trusted",
  "leading", "top", "popular", "reliable", "affordable", "praised",
  "high quality", "well reviewed", "friendly", "professional"];
const NEG_EN = ["worst", "poor", "avoid", "complaints", "complaint",
  "overpriced", "unreliable", "scam", "expensive", "bad", "slow",
  "criticised", "mixed reviews", "warning", "problems"];
const POS_AR = ["افضل", "ممتاز", "رائع", "موصى", "موثوق", "رائد",
  "مشهور", "ذو سمعه جيده", "محترف", "ينصح", "مميز", "اسعار مناسبه"];
const NEG_AR = ["اسوا", "سيء", "ضعيف", "شكاوي", "شكوي", "تجنب",
  "مبالغ", "غالي", "احتيال", "مشاكل", "بطيء", "تحذير"];
const NOT = ["not", "no", "never", "isn't", "wasn't", "hardly", "لا",
  "ليس", "ليست", "غير", "مو", "ما"];

const POS = [...POS_EN, ...POS_AR].map(fold);
const NEG = [...NEG_EN, ...NEG_AR].map(fold);
const NEGATORS = new Set(NOT.map(fold));

function score(window: string): number {
  const tokens = fold(window).split(/[^\p{L}\p{N}']+/u).filter(Boolean);
  const joined = " " + tokens.join(" ") + " ";
  let s = 0;
  for (const [list, sign] of [[POS, 1], [NEG, -1]] as const) {
    for (const w of list) {
      let at = joined.indexOf(" " + w + " ");
      while (at !== -1) {
        const head = joined.slice(0, at).trim();
        const idx = head === "" ? 0 : head.split(" ").length;
        const prior = tokens.slice(Math.max(0, idx - 3), idx);
        const flip = prior.some((p) => NEGATORS.has(p));
        s += flip ? -sign : sign;
        at = joined.indexOf(" " + w + " ", at + 1);
      }
    }
  }
  return s;
}

/** The sentence around an index of the folded text. */
function sentence(folded: string, at: number): string {
  const stop = /[.!?؟۔\n]/;
  let a = at;
  while (a > 0 && !stop.test(folded[a - 1]!)) a--;
  let b = at;
  while (b < folded.length && !stop.test(folded[b]!)) b++;
  return folded.slice(a, b);
}

/** Sentiment of the sentences in which a name occurs. `at` are
 *  indexes into `folded`, the text after `fold()`. */
export function sentimentAround(folded: string, at: number[]):
  Sentiment {
  if (at.length === 0) return "neutral";
  const seen = new Set<string>();
  let total = 0;
  for (const i of at) {
    const s = sentence(folded, i);
    if (seen.has(s)) continue;
    seen.add(s);
    total += score(s);
  }
  return total > 0 ? "positive" : total < 0 ? "negative" : "neutral";
}
