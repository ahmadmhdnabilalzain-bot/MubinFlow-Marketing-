// The logo screen's lines, held in English until their Arabic passes
// the gate (LEDGER 4wa); each is marked with the language it is in.
import { appLine } from "../../../../lib/app-lines";
import { clientGroupShown }
  from "../../../../../../../org/client-arabic/lines";
import held from "../../../../../../../org/client-arabic/held.json";

export type Words = {
  (id: string, vars?: Record<string, string | number>): React.ReactNode;
  has(id: string): boolean;
  /** The language the lines are really in. */
  lang: "en" | "ar";
  text(id: string, vars?: Record<string, string | number>): string;
};

export function heldWords(lang: "en" | "ar"): Words {
  const text = (id: string, vars: Record<string, string | number> = {}) =>
    appLine("app-logo", id, lang, vars);
  const shown = lang === "ar" && clientGroupShown("app-logo.title")
    ? "ar" : "en";
  const w = ((id, vars) => <span lang={shown}
    dir={shown === "ar" ? "rtl" : "ltr"}>{text(id, vars)}</span>) as Words;
  w.text = text;
  w.lang = shown;
  w.has = (id) => id in (held.lines as Record<string, object>)["app-logo"]!;
  return w;
}
