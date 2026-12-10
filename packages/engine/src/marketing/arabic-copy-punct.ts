import {
  MARKETING_ARABIC_LETTER, marketingCopyFault,
} from "./arabic-copy-fault";
import type { MarketingCopyFault } from "./arabic-copy-fault";

const AR = MARKETING_ARABIC_LETTER;
const LATIN = /[A-Za-z]/;
const FORM: Record<string, string> = { ",": "،", ";": "؛",
  "?": "؟" };
const NAME: Record<string, string> = { ",": "comma", ";": "semicolon",
  "?": "question mark" };
const ARABIC_MARK = /[،؛؟]/;

/** The nearest letter before `i`, skipping spaces and marks. */
function letterBefore(t: string, i: number): string {
  for (let k = i - 1; k >= 0; k--) {
    if (!/[\s‎‏؜]/.test(t[k]!)) return t[k]!;
  }
  return "";
}
function letterAfter(t: string, i: number): string {
  for (let k = i + 1; k < t.length; k++) {
    if (!/[\s‎‏؜]/.test(t[k]!)) return t[k]!;
  }
  return "";
}

/** Whether the clause round the mark (to the nearest sentence end or
 * line break) holds an Arabic letter. */
function arabicClause(t: string, i: number): boolean {
  const end = /[.!?\u061F\n]/;
  let a = i;
  while (a > 0 && !end.test(t[a - 1]!)) a--;
  let z = i + 1;
  while (z < t.length && !end.test(t[z]!)) z++;
  return [...t.slice(a, z)].some((c) => AR.test(c));
}

/** Punctuation not in Arabic form: a Latin comma, semicolon or question
 * mark beside Arabic words (never between digits, as in 1,500 or
 * 10:30), an Arabic mark in an English sentence, and a space before an
 * Arabic mark. Each with its place and the right mark. */
export function marketingArabicPunctuation(text: string):
MarketingCopyFault[] {
  const out: MarketingCopyFault[] = [];
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    const b = letterBefore(text, i);
    const a = letterAfter(text, i);
    const digits = /\d/.test(text[i - 1] ?? "")
      && /\d/.test(text[i + 1] ?? "");
    if (FORM[c] && !digits && AR.test(b)) {
      out.push(marketingCopyFault(text, "punctuation", "fault", i, i + 1,
        `a Latin ${NAME[c]} beside Arabic words; Arabic writes it `
        + `as ${FORM[c]}`, FORM[c]));
    } else if (ARABIC_MARK.test(c) && LATIN.test(b) && LATIN.test(a)
      && !arabicClause(text, i)) {
      const latin = Object.keys(FORM).find((k) => FORM[k] === c)!;
      out.push(marketingCopyFault(text, "punctuation", "fault", i, i + 1,
        `an Arabic mark between English words; write ${latin}`, latin));
    }
    if (ARABIC_MARK.test(c) && text[i - 1] === " " && AR.test(b)) {
      out.push(marketingCopyFault(text, "punctuation-space", "fault",
        i - 1, i + 1, "no space goes before an Arabic mark", c));
    }
  }
  return out;
}
