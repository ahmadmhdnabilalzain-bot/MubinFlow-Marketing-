import type { IndexView } from "./types";
import { clientLine } from "../../../../../org/client-arabic/lines";

type Words = { switchLabel: string; listLabel: string;
  views: Record<IndexView, string> };

const read = (l: "en" | "ar"): Words => {
  const w = (k: string) => clientLine(`element-words.${k}`)[l];
  return { switchLabel: w("switchLabel"), listLabel: w("listLabel"),
    views: { vertical: w("view.vertical"), horizontal: w("view.horizontal"),
      grid: w("view.grid") } };
};

/** The words the element itself shows: English and formal Arabic, lines
 * of the gated store (group `element-words`, LEDGER 4me). */
export const WORDS: Record<"en" | "ar", Words> = {
  en: read("en"), ar: read("ar"),
};

/** 1 becomes "01"; in Arabic the digits are Arabic-Indic (4rh). */
export function numberOf(i: number, lang: "en" | "ar"): string {
  const s = String(i + 1).padStart(2, "0");
  if (lang === "en") return s;
  return s.replace(/\d/g, (d) => String.fromCharCode(0x0660 + Number(d)));
}
