import {
  MARKETING_ARABIC_LETTER,
} from "./arabic-copy-fault";

const letters = (t: string, re: RegExp) =>
  [...t].filter((c) => re.test(c)).length;

/** Whether the text is mostly Arabic, as its letters count. */
export function marketingArabicDominant(text: string): boolean {
  const latin = letters(text, /[A-Za-z]/);
  return letters(text, MARKETING_ARABIC_LETTER) >= Math.max(latin, 1);
}
