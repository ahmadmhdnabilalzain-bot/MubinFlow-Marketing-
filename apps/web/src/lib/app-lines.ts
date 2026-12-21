// LEDGER 4me: the Arabic twin of an English page copy, read from the
// client Arabic store (org/client-arabic/groups/<group>.json). The
// store holds each line as `a.b.c` for the English object's own path.
// A group is shown in Arabic only once its gate record passes; until
// then every line reads its English, so the client sees English.
import { marketingClientLine } from "@payroll/contract";

type Tree = string | readonly string[] | { readonly [k: string]: Tree };

/** The same-shaped copy in Arabic (the English while not gated). */
export function appArabic<T extends Tree>(group: string, en: T): T {
  const walk = (node: Tree, path: string): Tree => {
    if (typeof node === "string") {
      return marketingClientLine(`${group}.${path}`).ar;
    }
    if (Array.isArray(node)) {
      return node.map((n, i) => walk(n, `${path}.${i}`)) as string[];
    }
    return Object.fromEntries(Object.entries(node as object).map(
      ([k, v]) => [k, walk(v as Tree, path ? `${path}.${k}` : k)]));
  };
  return walk(en, "") as T;
}

/** One line of a group in the reader's language. */
export const appLine = (group: string, id: string, lang: "en" | "ar",
  vars: Record<string, string | number> = {}): string =>
  marketingClientLine(`${group}.${id}`, vars)[lang];
