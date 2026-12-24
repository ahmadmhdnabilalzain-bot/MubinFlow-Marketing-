// The strings of a messages file as lines for the gate, and the gate on
// them (LEDGER 4me): a part of the Arabic messages is shown only when
// the record of that part passes; otherwise the English is shown.
import { marketingArabicRecordCovers } from "./record";
import type { MarketingArabicLine } from "./types";

type Tree = { [k: string]: Tree | string | number | boolean | null };
const at = (o: Tree, path: string): unknown => path.split(".")
  .filter(Boolean).reduce<unknown>((x, k) => (x as Tree | undefined)?.[k],
    o);

/** Every string under `prefix`, with the English of the same key, as
 * lines named by their key path. */
export function marketingMessageLines(ar: Tree, en: Tree,
  prefix: string): MarketingArabicLine[] {
  const out: MarketingArabicLine[] = [];
  const walk = (a: unknown, e: unknown, id: string) => {
    if (typeof a === "string") {
      out.push({ id, ar: a, ...(typeof e === "string" ? { en: e } : {}) });
    } else if (a && typeof a === "object") {
      for (const k of Object.keys(a)) {
        walk((a as Tree)[k], (e as Tree | undefined)?.[k], `${id}.${k}`);
      }
    }
  };
  walk(at(ar, prefix), at(en, prefix), prefix);
  return out;
}

const put = (o: Tree, path: string, v: unknown) => {
  const keys = path.split(".");
  const last = keys.pop()!;
  const into = keys.reduce<Tree>((x, k) => x[k] as Tree, o);
  into[last] = v as Tree;
};

/** The Arabic messages with each gated part that has no passing record
 * replaced by its English. `records` is by prefix. */
export function marketingGateMessages(ar: Tree, en: Tree,
  gated: readonly string[], records: Readonly<Record<string, unknown>>):
  Tree {
  const out = structuredClone(ar);
  for (const p of gated) {
    if (!marketingArabicRecordCovers(records[p],
      marketingMessageLines(ar, en, p))) put(out, p, at(en, p));
  }
  return out;
}
