// The particle count in the status line. One digit set per language,
// chosen here and not by the browser: Arabic uses Arabic-Indic digits
// with the Arabic thousands separator, like every other number on the
// Arabic page (`b1_n`, `b3_n`). English uses Western digits.
import type { Lang } from "./content";

const TAG: Record<Lang, string> = { en: "en", ar: "ar-u-nu-arab" };

export function langOf(code: string): Lang {
  return code.toLowerCase().startsWith("ar") ? "ar" : "en";
}

export function formatCount(n: number, code: string): string {
  const l = langOf(code);
  return new Intl.NumberFormat(TAG[l], { useGrouping: true }).format(n);
}
