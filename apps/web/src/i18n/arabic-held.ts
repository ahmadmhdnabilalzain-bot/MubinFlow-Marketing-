// LEDGER 4wa: an app line whose Arabic waits for the check shows its
// English. No imports but the list: the talk window loads this too.
import held from "../messages/arabic-held.json";

export const HELD_LINES: readonly string[] = held.keys;

type Tree = Record<string, unknown>;

/** `ar` with each held line under `prefix` read from `en`. */
export function withHeld<T>(ar: T, en: unknown, prefix = "",
  keys: readonly string[] = HELD_LINES): T {
  const out = structuredClone(ar) as Tree;
  for (const key of keys) {
    if (!key.startsWith(prefix)) continue;
    const path = key.slice(prefix.length).split(".");
    const last = path.pop()!;
    let into: Tree | undefined = out;
    let from: Tree | undefined = en as Tree;
    for (const k of path) {
      into = into?.[k] as Tree | undefined;
      from = from?.[k] as Tree | undefined;
    }
    if (into && from && last in from) into[last] = from[last];
  }
  return out as T;
}
