// Text rules for captions: how long a line reads, which way it runs,
// and where a caption's text breaks into lines.
import type { CaptionLanguage, CaptionLimits } from "./captions-types";

const MARKS = new RegExp("[\\u064B-\\u065F\\u0670\\u0640\\u200B-\\u200F"
  + "\\u202A-\\u202E\\u2066-\\u2069]", "gu");
const ARABIC = new RegExp("[\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF"
  + "\\uFB50-\\uFDFF\\uFE70-\\uFEFF]", "u");
const END = /[.!?…؟۔]["')»”]*$/u;
const SOFT = /[,;:،؛–—-]["')»”]*$/u;

/** Characters a viewer reads: no line breaks, no direction marks, no
 * Arabic vowel marks or tatweel. */
export function readLength(s: string): number {
  return [...s.replace(MARKS, "").replace(/\n/g, "")].length;
}

/** `rtl` when the language is Arabic and the text holds any Arabic
 * letter, so a brand name inside an Arabic line does not turn the
 * line round; a line of Latin letters alone stays `ltr`. */
export function directionOf(text: string, language: CaptionLanguage):
"ltr" | "rtl" {
  return language === "ar" && [...text].some((c) => ARABIC.test(c))
    ? "rtl" : "ltr";
}

/** Whether a word ends a sentence. */
export const endsSentence = (w: string) => END.test(w);

/** Splits `text` into at most `maxLines` lines within the line
 * length, or null when it cannot be done. Two lines break at the
 * place that keeps them even, the second the longer or equal, not
 * leaving one word alone below, and after a comma where it can. */
export function splitLines(text: string, l: CaptionLimits):
string[] | null {
  const t = text.trim().replace(/\s+/g, " ");
  if (readLength(t) <= l.charsPerLine) return [t];
  if (l.maxLines < 2) return null;
  const words = t.split(" ");
  let best: { at: number; score: number } | null = null;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(" "), b = words.slice(i).join(" ");
    const la = readLength(a), lb = readLength(b);
    if (la > l.charsPerLine || lb > l.charsPerLine) continue;
    const score = Math.abs(la - lb) + (la > lb ? 3 : 0)
      + (i === words.length - 1 ? 10 : 0) + (SOFT.test(words[i - 1]!)
        ? -4 : 0);
    if (!best || score < best.score) best = { at: i, score };
  }
  return best ? [words.slice(0, best.at).join(" "),
    words.slice(best.at).join(" ")] : null;
}
