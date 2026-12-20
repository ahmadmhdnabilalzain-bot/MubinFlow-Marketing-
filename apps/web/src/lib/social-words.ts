// The words of the client's side of a content order, from the one file
// that holds them in both languages (org/social-client-lines.json), in
// the reader's language.
import lines from "../../../../org/social-client-lines.json";
import type { Locale } from "../i18n/config";

type Line = string | string[];
type Both = { en: Line; ar: Line };
const one = (l: Line) => [l].flat().join("");

/** Every `ui` line in the reader's language, `{day}` filled. */
export function uiWords(lang: Locale, day = ""): Record<string, string> {
  const ui = lines.ui as unknown as Record<string, Both>;
  return Object.fromEntries(Object.entries(ui).map(([k, v]) =>
    [k, one(v[lang]).replace("{day}", day)]));
}

/** The labels of the thread kinds this order adds. */
export function kindWords(lang: Locale): Record<string, string> {
  const l = lines.labels as unknown as Record<string, Both>;
  return Object.fromEntries(Object.entries(l).map(([k, v]) =>
    [k, one(v[lang])]));
}
