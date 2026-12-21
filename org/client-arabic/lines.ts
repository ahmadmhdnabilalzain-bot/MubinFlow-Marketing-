// LEDGER 4me: a reader of the gated store with no dependencies, for
// the libraries that run in a browser or a built site and cannot take
// the contract package. Same rule as marketingClientLine: a group is
// shown in Arabic only once its gate record passes (gated.json); until
// then the client reads the English in its place.
import ar from "./ar.json";
import en from "./en.json";
import status from "./gated.json";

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
  const e = text(en as Store, id, vars);
  const shown = status.gated.includes(id.slice(0, id.indexOf(".")));
  return { en: e, ar: shown ? text(ar as Store, id, vars) : e };
}

/** The Arabic as filed, whether or not its group has passed the gate
 * (for the checks of the store itself; never for a client). */
export const filedArabic = (id: string): string =>
  text(ar as Store, id, {});

/** Whether the group of a line is shown in Arabic. */
export const clientGroupShown = (id: string): boolean =>
  status.gated.includes(id.slice(0, id.indexOf(".")));
