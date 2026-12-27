// LEDGER 4me: the one place client-facing Arabic written in code lives
// (org/client-arabic/). A group is shown in Arabic only once its gate
// record passes (listed in gated.json after `tools/arabic-gate.mjs run
// client:<group>`); until then the client reads the English in its
// place. Code never holds a client-facing Arabic literal of its own.
import ar from "../../../org/client-arabic/ar.json";
import en from "../../../org/client-arabic/en.json";
import status from "../../../org/client-arabic/gated.json";
import held from "../../../org/client-arabic/held.json";
import { marketingClientGroupFiles } from "./marketing-client-groups";

type Store = Readonly<Record<string, Readonly<Record<string,
  string | readonly string[]>>>>;
export type MarketingClientLine = { readonly en: string;
  readonly ar: string };
export type MarketingClientVars = Readonly<Record<string,
  string | number>>;

/** The one line that says where to ask about something left out: every
 * road that leaves a thing out says this and nothing about a person
 * (4qp). */
export const MARKETING_ASK_IN_CHAT = "order.ask-in-chat";

/** English-only lines added after their group's gate (4wa). */
const HELD: Store = held.lines;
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

/** Whether a line is held in English: not in the store, in the held
 * file (4wa). Its group's gate does not reach it. */
export const marketingClientLineHeld = (id: string): boolean => {
  const [g, k] = split(id);
  return join(EN[g]?.[k]) === "" && join(HELD[g]?.[k]) !== "";
};

/** The text of one key: `group.key`, with `{name}` slots filled. */
const text = (s: Store, id: string, v: MarketingClientVars): string => {
  const [g, k] = split(id);
  const raw = join(s[g]?.[k]) || join(HELD[g]?.[k]);
  if (raw === "") throw new Error(`no client line ${id}`);
  return raw.replace(/\{(\w+)\}/g, (m, n: string) => String(v[n] ?? m));
};

/** The line for a client in both languages. Its Arabic is the gated
 * Arabic, or the English while the group has no passing record or the
 * line is held (a line added after the gate, 4wa). */
export function marketingClientLine(id: string,
  vars: MarketingClientVars = {}): MarketingClientLine {
  const e = text(EN, id, vars);
  const served = MARKETING_CLIENT_ARABIC_GATED.includes(split(id)[0])
    && !marketingClientLineHeld(id);
  return { en: e, ar: served ? text(AR, id, vars) : e };
}

/** Whether the group's Arabic is shown (it has a passing record). */
export const marketingClientArabicShown = (group: string): boolean =>
  MARKETING_CLIENT_ARABIC_GATED.includes(group);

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

/** What a page lists of one group: the store's lines, then the held
 * ones, English in both (4wa). The gate reads the store alone. */
export function marketingClientShownLines(group: string):
  { id: string; ar: string; en: string }[] {
  const held = Object.entries(HELD[group] ?? {})
    .filter(([k]) => marketingClientLineHeld(`${group}.${k}`))
    .map(([k, v]) => ({ id: `client.${group}.${k}`, ar: join(v),
      en: join(v) }));
  return [...marketingClientArabicLines(group), ...held];
}

/** One message for both readers: the English, then the Arabic; the
 * English alone while the Arabic is not shown. */
export const marketingClientBoth = (l: MarketingClientLine): string =>
  l.ar === l.en ? l.en : `${l.en} ${l.ar}`;
