// Text helpers: Arabic normalising, name search, language of a text.

const MARKS = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/g;

/** Folds Arabic spellings that differ only by marks, tatweel, alef
 *  form, ta marbuta or alef maksura, and lower-cases Latin letters. */
export function fold(s: string): string {
  return s.normalize("NFKC").replace(MARKS, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
    .toLowerCase();
}

const WORD = /[\p{L}\p{N}]/u;

/** Index of the first whole-word match of a name, or -1. Latin names
 *  must not sit inside a longer word; Arabic names may carry the
 *  attached prefixes و ب ل ف ك ال. */
export function find(text: string, name: string, from = 0): number {
  const t = fold(text);
  const n = fold(name).trim();
  if (n === "") return -1;
  let i = t.indexOf(n, from);
  while (i !== -1) {
    const before = i === 0 ? "" : t[i - 1]!;
    const after = t[i + n.length] ?? "";
    const arabic = /[؀-ۿ]/.test(n);
    const okBefore = before === "" || !WORD.test(before)
      || arabic && /[وبلفك]/.test(before)
        && (i < 2 || !WORD.test(t[i - 2]!));
    if (okBefore && (after === "" || !WORD.test(after))) return i;
    i = t.indexOf(n, i + 1);
  }
  return -1;
}

/** The language a text is mostly written in. */
export function langOf(s: string): "en" | "ar" {
  const ar = (s.match(/[؀-ۿ]/g) ?? []).length;
  const la = (s.match(/[A-Za-z]/g) ?? []).length;
  return ar > la ? "ar" : "en";
}

/** A host from an address, without `www.`; null if not an address. */
export function hostOf(url: string): string | null {
  try { return new URL(url).hostname.toLowerCase().replace(/^www\./, ""); }
  catch { return null; }
}
