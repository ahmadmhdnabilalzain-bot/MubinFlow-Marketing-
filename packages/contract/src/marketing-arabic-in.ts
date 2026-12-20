// LEDGER 4me: reading a client-facing Arabic string from the gated
// store. Small on purpose: a browser bundle that draws client text
// takes this module and the one group file it reads, never the whole
// store. A group shows its Arabic only once its gate record passes
// (listed in org/client-arabic/gated.json); until then the English
// beside the call in the code stands in its place.
import status from "../../../org/client-arabic/gated.json";

export type MarketingArabicVars = Readonly<Record<string,
  string | number>>;
type GroupFile = { readonly ar: Readonly<Record<string,
  string | readonly string[]>> };

/** Groups whose Arabic has a passing gate record. */
export const MARKETING_CLIENT_ARABIC_GATED: readonly string[] =
  status.gated;

/** Tests of how Arabic pages are drawn (direction, shaping, layout)
 * need real Arabic in them. Only a test run asks for that, through
 * the vitest config of the package; no served build sets the switch,
 * and a gate test fails if a file outside tests does. */
const testShow = (): boolean => {
  const g = globalThis as { process?: { env?: Record<string,
    string | undefined> }; __MARKETING_ARABIC_SHOW__?: boolean };
  return g.process?.env?.["MARKETING_ARABIC_TEST_SHOW"] === "1"
    // a demo bundle built by such a test says so with this global
    || g.__MARKETING_ARABIC_SHOW__ === true;
};

/** Whether the group's Arabic is shown (it has a passing record). */
export const marketingClientArabicShown = (group: string): boolean =>
  MARKETING_CLIENT_ARABIC_GATED.includes(group) || testShow();

const filled = (raw: string | readonly string[] | undefined,
  v: MarketingArabicVars): string => (typeof raw === "string" ? raw
  : (raw ?? []).join("")).replace(/\{(\w+)\}/g,
  (m, n: string) => String(v[n] ?? m));

/** The reader of one group file: `(key, english, slots)` gives the
 * Arabic of `key` once `group` is gated, else `english`. */
export const marketingArabicIn = (group: string, file: GroupFile) =>
  (key: string, english: string, vars: MarketingArabicVars = {}):
  string => {
    if (!marketingClientArabicShown(group)) return english;
    const ar = filled(file.ar[key], vars);
    if (ar === "") throw new Error(`no client line ${group}.${key}`);
    return ar;
  };

/** Data that carries `{ en, ar }` pairs of its own (a JSON file read
 * at load): until `group` has a passing record every `ar` shows the
 * `en` beside it. The Arabic stays in the file, where the gate reads
 * it (`tools/arabic-gate.mjs run data:<name>`). */
export function marketingGatePairs<T>(group: string, data: T): T {
  if (marketingClientArabicShown(group)) return data;
  const walk = (x: unknown): unknown => {
    if (Array.isArray(x)) return x.map(walk);
    if (x === null || typeof x !== "object") return x;
    const o = x as Record<string, unknown>;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(o)) out[k] = walk(v);
    const ar = o["ar"];
    if ("en" in o && (typeof ar === "string" || (Array.isArray(ar)
      && ar.every((x) => typeof x === "string")))) out["ar"] = o["en"];
    return out;
  };
  return walk(data) as T;
}
