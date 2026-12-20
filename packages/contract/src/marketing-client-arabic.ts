// LEDGER 4me: the one place client-facing Arabic written in code lives
// (org/client-arabic/). A group is shown in Arabic only once its gate
// record passes (listed in gated.json after `tools/arabic-gate.mjs run
// client:<group>`); until then the client reads the English in its
// place. Code never holds a client-facing Arabic literal of its own.
import ar from "../../../org/client-arabic/ar.json";
import en from "../../../org/client-arabic/en.json";
import status from "../../../org/client-arabic/gated.json";
import { marketingClientGroupFiles } from "./marketing-client-groups";

type Store = Readonly<Record<string, Readonly<Record<string,
  string | readonly string[]>>>>;
export type MarketingClientLine = { readonly en: string;
  readonly ar: string };
export type MarketingClientVars = Readonly<Record<string,
  string | number>>;

const AR: Store = { ...ar, ...marketingClientGroupFiles("ar") };
const EN: Store = { ...en, ...marketingClientGroupFiles("en") };

/** Groups whose Arabic has a passing gate record. */
export const MARKETING_CLIENT_ARABIC_GATED: readonly string[] =
  status.gated;

const join = (v: string | readonly string[] | undefined): string =>
  v === undefined ? "" : typeof v === "string" ? v : v.join("");

const split = (id: string): [string, string] => {
  const at = id.indexOf(".");
  return [id.slice(0, at), id.slice(at + 1)];
};

/** The text of one key: `group.key`, with `{name}` slots filled. */
const text = (s: Store, id: string, v: MarketingClientVars): string => {
  const [g, k] = split(id);
  const raw = join(s[g]?.[k]);
  if (raw === "") throw new Error(`no client line ${id}`);
  return raw.replace(/\{(\w+)\}/g, (m, n: string) => String(v[n] ?? m));
};

/** The line for a client in both languages. Its Arabic is the gated
 * Arabic, or the English while the group has no passing record. */
export function marketingClientLine(id: string,
  vars: MarketingClientVars = {}): MarketingClientLine {
  const e = text(EN, id, vars);
  const served = marketingClientArabicShown(split(id)[0]);
  return { en: e, ar: served ? text(AR, id, vars) : e };
}

/** Tests of how Arabic pages are drawn (direction, shaping, layout)
 * need real Arabic in them. Only a test run can ask for that: the
 * switch is read only under vitest, never in a served build. */
const env = (globalThis as { process?: { env?: Record<string,
  string | undefined> } }).process?.env;
const TEST_SHOW = env?.["VITEST"] !== undefined
  && env?.["MARKETING_ARABIC_TEST_SHOW"] === "1";

/** Whether the group's Arabic is shown (it has a passing record). */
export const marketingClientArabicShown = (group: string): boolean =>
  MARKETING_CLIENT_ARABIC_GATED.includes(group) || TEST_SHOW;

/** Every group of the store. */
export const marketingClientArabicGroups = (): string[] =>
  Object.keys(AR);

/** The lines of one group for the gate: id, Arabic and English. */
export function marketingClientArabicLines(group: string):
  { id: string; ar: string; en: string }[] {
  return Object.keys(AR[group] ?? {}).map((k) => ({
    id: `client.${group}.${k}`, ar: join(AR[group]?.[k]),
    en: join(EN[group]?.[k]) }));
}

/** One message for both readers: the English, then the Arabic; the
 * English alone while the Arabic is not shown. */
export const marketingClientBoth = (l: MarketingClientLine): string =>
  l.ar === l.en ? l.en : `${l.en} ${l.ar}`;

/** A string in the client's Arabic seat: the Arabic of `group.key`
 * (slots `{s0}` filled) once its group has a passing record, else the
 * `english` that stands beside it in the code. */
export function marketingArabicOr(id: string, english: string,
  vars: MarketingClientVars = {}): string {
  return marketingClientArabicShown(split(id)[0]) ? text(AR, id, vars)
    : english;
}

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
