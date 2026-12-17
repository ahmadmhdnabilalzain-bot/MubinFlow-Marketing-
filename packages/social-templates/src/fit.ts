// Fitting a headline to its box before the browser sees it, and the
// text hygiene every template shares.
import { MARKETING_LIMITS, type Box, type Lang, type SlideCopy }
  from "./types";

export const esc = (s: string): string => s.replace(/&/g, "&amp;")
  .replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const ARABIC = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
/** Arabic-Indic digits for an Arabic slide: one digit system per slide. */
export function digitsFor(lang: Lang, s: string): string {
  return lang === "ar" ? s.replace(/[0-9]/g, (d) =>
    String.fromCharCode(0x0660 + Number(d))) : s;
}

export const hasArabic = (s: string): boolean => ARABIC.test(s);

/** Lines a text takes in a box `width` px wide at `size` px. */
export function linesAt(text: string, size: number, width: number,
  lang: Lang, wide?: number): number {
  const em = wide ?? (lang === "ar" ? 0.58 : 0.56);
  const per = Math.max(1, Math.floor(width / (size * em)));
  let lines = 1, run = 0;
  for (const w of text.split(/\s+/).filter(Boolean)) {
    const need = run === 0 ? w.length : run + 1 + w.length;
    if (need > per && run > 0) { lines++; run = w.length; }
    else run = need;
    while (run > per) { lines++; run -= per; }
  }
  return lines;
}

/** The largest size in the box's range that fits its line count. */
export function fitPx(text: string, box: Box, lang: Lang,
  wide?: number): number {
  for (let s = box.max; s > box.min; s -= 2) {
    if (linesAt(text, s, box.w, lang, wide) <= box.lines) return s;
  }
  return box.min;
}

/** Refuses copy the layouts were not drawn for; says which and why. */
export function checkCopy(c: SlideCopy, lang: Lang): void {
  if (!c.headline.trim()) throw new Error("copy: the headline is empty");
  for (const k of Object.keys(MARKETING_LIMITS) as
    (keyof typeof MARKETING_LIMITS)[]) {
    const v = c[k] ?? "";
    if (v.length > MARKETING_LIMITS[k]) {
      throw new Error(`copy: ${k} is ${v.length} characters, `
        + `the limit is ${MARKETING_LIMITS[k]}`);
    }
  }
  const h = c.headline;
  if (lang === "ar" && !hasArabic(h)) {
    throw new Error("copy: the headline is not in Arabic");
  }
  if (lang === "en" && hasArabic(h)) {
    throw new Error("copy: the headline is not in English");
  }
}
