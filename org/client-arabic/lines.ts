// LEDGER 4me: a reader of the gated store with no dependencies, for
// the libraries that run in a browser or a built site and cannot take
// the contract package. Same rule as marketingClientLine: a group is
// shown in Arabic only once its gate record passes (gated.json); until
// then the client reads the English in its place.
import ar from "./ar.json";
import en from "./en.json";
import status from "./gated.json";
import held from "./held.json";

type Store = Readonly<Record<string, Readonly<Record<string,
  string | readonly string[]>>>>;
export type ClientLine = { readonly en: string; readonly ar: string };
export type ClientVars = Readonly<Record<string, string | number>>;

const join = (v: string | readonly string[] | undefined): string =>
  v === undefined ? "" : typeof v === "string" ? v : v.join("");

const text = (s: Store, id: string, v: ClientVars): string => {
  const at = id.indexOf(".");
  const raw = join(s[id.slice(0, at)]?.[id.slice(at + 1)]);
  if (raw === "") throw new Error(`no client line ${id}`);
  return raw.replace(/\{(\w+)\}/g, (m, n: string) => String(v[n] ?? m));
};

/** `group.key` in both languages, with `{name}` slots filled. */
export function clientLine(id: string, vars: ClientVars = {}):
  ClientLine {
  const at = id.indexOf("."), g = id.slice(0, at), k = id.slice(at + 1);
  // a held line (LEDGER 4wa) is English in both languages
  const isHeld = (held.lines as Store)[g]?.[k] !== undefined;
  const e = text(isHeld ? held.lines as Store : en as Store, id, vars);
  const shown = !isHeld && status.gated.includes(g);
  return { en: e, ar: shown ? text(ar as Store, id, vars) : e };
}

/** The Arabic as filed, whether or not its group has passed the gate
 * (for the checks of the store itself; never for a client). */
export const filedArabic = (id: string): string =>
  text(ar as Store, id, {});

/** Whether the group of a line is shown in Arabic. */
export const clientGroupShown = (id: string): boolean =>
  status.gated.includes(id.slice(0, id.indexOf(".")));

/** The language a client text is really in: Arabic only once its group
 * is shown in Arabic, otherwise English. Page and element `lang` and
 * `dir` follow this, so English text is never set right to left. */
export const shownLang = (lang: "en" | "ar", id: string): "en" | "ar" =>
  lang === "ar" && clientGroupShown(id) ? "ar" : "en";

/** The direction that goes with `shownLang`. */
export const shownDir = (lang: "en" | "ar", id: string): "ltr" | "rtl" =>
  shownLang(lang, id) === "ar" ? "rtl" : "ltr";
