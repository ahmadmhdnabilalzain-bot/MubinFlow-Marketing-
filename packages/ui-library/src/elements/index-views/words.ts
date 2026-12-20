import type { IndexView } from "./types";

type Words = { switchLabel: string; listLabel: string;
  views: Record<IndexView, string> };

/** The words the element itself shows: English and formal Arabic. */
export const WORDS: Record<"en" | "ar", Words> = {
  en: { switchLabel: "Show the index as", listLabel: "Index",
    views: { vertical: "List", horizontal: "Row", grid: "Grid" } },
  ar: { switchLabel: "عرض الفهرس على شكل", listLabel: "الفهرس",
    views: { vertical: "قائمة", horizontal: "صف", grid: "شبكة" } },
};

/** 1 becomes "01"; in Arabic the digits are Arabic-Indic (4rh). */
export function numberOf(i: number, lang: "en" | "ar"): string {
  const s = String(i + 1).padStart(2, "0");
  if (lang === "en") return s;
  return s.replace(/\d/g, (d) => String.fromCharCode(0x0660 + Number(d)));
}
