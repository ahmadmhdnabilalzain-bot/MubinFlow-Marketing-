import {
  MarketingRegulatedSectors,
  MARKETING_RUNAWAY_ITEMS,
} from "@payroll/contract";
import { z } from "zod";
import { marketingArabicNormalise } from "./arabic-normalise";
import { marketingArabicStems } from "./arabic-words";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";

/** Why a licence could not be read against a table. */
export const MARKETING_REGULATED_CODES = [
  "invalid-input", "invalid-table", "too-many-activities",
] as const;
export type MarketingRegulatedCode =
  (typeof MARKETING_REGULATED_CODES)[number];
type Refused = MarketingRefusal<MarketingRegulatedCode>;

const MAX_ACTIVITIES = 200;
const words = (s: string) => marketingArabicNormalise(s)
  .split(" ").filter((w) => w !== "");
type MarketingRegulatedTable = z.infer<typeof MarketingRegulatedSectors>;

/** What one activity of the licence came to. */
export type MarketingActivityVerdict = {
  index: number;
  verdict: "regulated" | "prohibited" | "not-regulated" | "unsure";
  sectors: string[];
  matched: string[];
};

/** Words that join or introduce activities and say nothing about them. */
export const MARKETING_LICENCE_FILLERS: readonly string[] = [
  "\u0648", "\u0641\u064A", "\u0645\u0646", "\u0639\u0644\u0649",
  "\u0625\u0644\u0649", "\u0639\u0646", "\u0645\u0639", "\u0623\u0648",
  "\u062B\u0645", "\u062D\u062A\u0649", "and", "of", "the", "in", "for",
  "to", "or", "with", "a", "an", "at", "by",
];
const Input = z.strictObject({
  activities: z.array(z.unknown()),
  table: z.unknown(),
  // bound: id: each entry is a name
  fillers: z.array(z.string().max(100)).max(MARKETING_RUNAWAY_ITEMS).optional(),
});
// "al" and "wa-al": the article, alone or after the conjunction wa.
const ARTICLE = ["ال", "وال"];

/** The words of an activity, each also tried without "al" or "wa-al". */
function candidates(w: string): string[] {
  const out = [w];
  for (const a of ARTICLE) if (w.startsWith(a) && w.length > a.length) {
    out.push(w.slice(a.length));
  }
  return out;
}

type Term = { t: string; w: string[] };
type Prepared = { sectors: { id: string; advertising: string;
  terms: Term[] }[]; ordinary: Term[] };
const prep = (t: string): Term => ({ t, w: words(t) });

function prepare(table: MarketingRegulatedTable): Prepared {
  return {
    sectors: table.sectors.map((s) => ({ id: s.id,
      advertising: s.advertising,
      terms: [...s.termsEn, ...s.termsAr].map(prep) })),
    ordinary: [...table.ordinaryTerms.en, ...table.ordinaryTerms.ar]
      .map(prep) };
}

/** Where a term starts in the words of an activity, whole words, each
 * word given as the set of forms it may be read as. */
function starts(forms: Set<string>[], t: Term): number[] {
  const out: number[] = [];
  for (let i = 0; i + t.w.length <= forms.length; i++) {
    if (t.w.every((w, k) => forms[i + k]!.has(w))) out.push(i);
  }
  return out;
}

/** Whether a word is a filler, alone or after one attached wa or fa. */
function isFiller(w: string, fillers: Set<string>): boolean {
  if (fillers.has(w)) return true;
  const first = w[0];
  return (first === "\u0648" || first === "\u0641")
    && w.length > 1 && fillers.has(w.slice(1));
}

/** Whether every word is covered by an ordinary term or is a filler. */
function allCovered(text: string[], ord: Set<string>[], p: Prepared,
  fillers: Set<string>): { covered: boolean; matched: string[] } {
  const done = new Array<boolean>(text.length).fill(false);
  const matched: string[] = [];
  for (const t of p.ordinary) {
    for (const at of starts(ord, t)) {
      for (let k = at; k < at + t.w.length; k++) done[k] = true;
      matched.push(t.t);
    }
  }
  const ok = text.every((w, i) => done[i] || isFiller(w, fillers));
  return { covered: ok && matched.length > 0, matched };
}

function readActivity(raw: unknown, index: number, p: Prepared,
  fillers: Set<string>): MarketingActivityVerdict {
  const text = typeof raw === "string" && raw.length <= 2000
    ? words(raw) : [];
  const none = { index, sectors: [] as string[], matched: [] as string[] };
  if (text.length === 0) return { ...none, verdict: "unsure" };
  const reg = text.map((w) => new Set(marketingArabicStems(w)));
  const ord = text.map((w) => new Set(candidates(w)));
  const hit = p.sectors.map((s) => ({ s,
    got: s.terms.filter((t) => starts(reg, t).length > 0).map((t) => t.t) }))
    .filter((h) => h.got.length > 0);
  if (hit.length > 0) {
    const bad = hit.some((h) => h.s.advertising === "prohibited");
    return { index, verdict: bad ? "prohibited" : "regulated",
      sectors: hit.map((h) => h.s.id).sort(),
      matched: hit.flatMap((h) => h.got) };
  }
  const c = allCovered(text, ord, p, fillers);
  return c.covered
    ? { ...none, verdict: "not-regulated", matched: c.matched }
    : { ...none, verdict: "unsure" };
}

/**
 * What a trade licence's activities mean for advertising, against a
 * table. Each activity is matched on whole normalised words or phrases
 * (also with the Arabic article "al" or "wa-al" in front), never inside
 * a longer word; regulated terms are also tried with attached wa, fa,
 * ba, la, ka and the article taken off the activity's words. A
 * prohibited sector outranks a regulated one, and a regulated or
 * prohibited term anywhere in an activity gives that verdict. An
 * activity is `not-regulated` only when EVERY word of it is
 * covered by an ordinary term matched whole, or is a filler (an article,
 * conjunction or preposition from the `fillers` argument, default
 * MARKETING_LICENCE_FILLERS; one attached wa or fa is stripped only to
 * test this). Anything else is `unsure`: no
 * activities, text empty once normalised, or a word nothing covers. The
 * whole is `not-regulated` only when every activity is.
 */
export function marketingRegulatedFromLicence(input: unknown):
  | { ok: true; overall: MarketingActivityVerdict["verdict"];
    sectors: string[]; activities: MarketingActivityVerdict[] }
  | Refused {
  try {
    return read(input);
  } catch {
    return marketingRefuse("invalid-input", "The input could not be read.");
  }
}

function fillerSet(list: readonly string[]): Set<string> | null {
  const out = new Set<string>();
  for (const f of list) {
    const ws = words(f);
    if (ws.length === 0) return null;
    ws.forEach((w) => out.add(w));
  }
  return out;
}

function read(input: unknown) {
  const p = Input.safeParse(input);
  if (!p.success) {
    return marketingRefuse("invalid-input", "The input is not valid.");
  }
  if (p.data.activities.length > MAX_ACTIVITIES) {
    return marketingRefuse("too-many-activities",
      "The licence lists too many activities to read.");
  }
  const table = MarketingRegulatedSectors.safeParse(p.data.table);
  if (!table.success) {
    return marketingRefuse("invalid-table", "The table is not valid.");
  }
  if (p.data.activities.some((a) => typeof a === "string" && a.length > 2000)) {
    return marketingRefuse("invalid-input", "An activity is too long.");
  }
  const fillers = fillerSet(p.data.fillers ?? MARKETING_LICENCE_FILLERS);
  if (!fillers) return marketingRefuse("invalid-input",
    "A filler word has no letters once normalised.");
  const prepared = prepare(table.data);
  const activities = p.data.activities.map((a, i) =>
    readActivity(a, i, prepared, fillers));
  const has = (v: string) => activities.some((a) => a.verdict === v);
  const overall: MarketingActivityVerdict["verdict"] = has("prohibited")
    ? "prohibited" : has("regulated") ? "regulated"
    : activities.length === 0 || has("unsure") ? "unsure" : "not-regulated";
  const sectors = [...new Set(activities.flatMap((a) => a.sectors))].sort();
  return { ok: true as const, overall, sectors, activities };
}
