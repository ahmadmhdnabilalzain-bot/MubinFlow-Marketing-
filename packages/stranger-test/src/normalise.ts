// One way to compare words: case, accents, Arabic marks and digits
// are folded so that "Nōor", "NOOR" and "noor" are the same name.
const ARABIC_MARKS = /[ً-ٰٟـۖ-ۭ]/g;

/** Folded form: letters and digits only, lower case, no marks. */
export function normalise(s: string): string {
  return s.normalize("NFKD").replace(ARABIC_MARKS, "")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[آأإٱ]/g, "ا")
    .replace(/ى/g, "ي").replace(/ة/g, "ه")
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6F0))
    .toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
}

/** Exact after folding. */
export function same(a: string, b: string): boolean {
  const x = normalise(a);
  return x.length > 0 && x === normalise(b);
}

/** Words of a phrase, folded, without empties. */
export function words(s: string): string[] {
  return s.split(/[\s,;/|]+/).map(normalise).filter((w) => w.length > 0);
}
