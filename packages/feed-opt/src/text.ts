const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/** Lower case, Western digits, no Arabic marks, folded letter forms. */
export function normalise(text: string): string {
  return text
    .normalize("NFKC")
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)))
    .replace(/[ً-ٰٟـ]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[٫]/g, ".")
    .toLowerCase();
}

/** Numbers as written, with the unit stuck on when there is one. */
export function numbersIn(text: string): string[] {
  const out = normalise(text).match(/\d+(?:[.,]\d+)?/g) ?? [];
  return out.map((n) => n.replace(",", "."));
}

export const hasArabic = (t: string): boolean => /[؀-ۿ]/.test(t);

export const latinTokens = (t: string): string[] =>
  normalise(t).match(/[a-z][a-z0-9-]*/g) ?? [];

export function arabicShare(text: string): number {
  const letters = text.match(/\p{L}/gu) ?? [];
  if (letters.length === 0) return 0;
  return letters.filter((l) => hasArabic(l)).length / letters.length;
}
