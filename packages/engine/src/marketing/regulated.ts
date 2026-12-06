import { z } from "zod";
import { marketingArabicNormalise } from "./arabic";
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
const term = z.string().max(200).refine((t) => words(t).length > 0,
  { message: "a term must hold a word" });
const terms = (min: number) => z.strictObject({
  en: z.array(term).min(min).max(500), ar: z.array(term).min(min).max(500) });

/** The table that marks sectors: for each sector, its terms in both
 * languages and whether advertising it is regulated or prohibited; and
 * the activities that are ordinary. Another unit holds the real data. */
export const MarketingRegulatedTable = z.strictObject({
  sectors: z.array(z.strictObject({
    sector: z.string().min(1).max(80),
    advertising: z.enum(["regulated", "prohibited"]),
    terms: terms(1),
  })).min(1).max(200),
  ordinary: terms(0),
});
export type MarketingRegulatedTable = z.infer<typeof MarketingRegulatedTable>;

/** What one activity of the licence came to. */
export type MarketingActivityVerdict = {
  index: number;
  verdict: "regulated" | "prohibited" | "not-regulated" | "unsure";
  sectors: string[];
  matched: string[];
};

const Input = z.strictObject({
  activities: z.array(z.unknown()),
  table: z.unknown(),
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

function hasTerm(text: string[], t: string): boolean {
  const tw = words(t);
  for (let i = 0; i + tw.length <= text.length; i++) {
    const ok = tw.every((w, k) => candidates(text[i + k]!).includes(w));
    if (ok) return true;
  }
  return false;
}

const both = (t: { en: string[]; ar: string[] }) => [...t.en, ...t.ar];

function readActivity(raw: unknown, index: number,
  table: MarketingRegulatedTable): MarketingActivityVerdict {
  const text = typeof raw === "string" && raw.length <= 2000
    ? words(raw) : [];
  const none = { index, sectors: [] as string[], matched: [] as string[] };
  if (text.length === 0) return { ...none, verdict: "unsure" };
  const hit = table.sectors.map((s) => ({ s,
    got: both(s.terms).filter((t) => hasTerm(text, t)) }))
    .filter((h) => h.got.length > 0);
  if (hit.length > 0) {
    const bad = hit.some((h) => h.s.advertising === "prohibited");
    return { index, verdict: bad ? "prohibited" : "regulated",
      sectors: hit.map((h) => h.s.sector).sort(),
      matched: hit.flatMap((h) => h.got) };
  }
  const plain = both(table.ordinary).filter((t) => hasTerm(text, t));
  return plain.length > 0
    ? { ...none, verdict: "not-regulated", matched: plain }
    : { ...none, verdict: "unsure" };
}

/**
 * What a trade licence's activities mean for advertising, against a
 * table. Each activity is matched on whole normalised words or phrases
 * (also with the Arabic article "al" or "wa-al" in front), never inside
 * a longer word. A prohibited sector outranks a regulated one, and a
 * regulated or prohibited match outranks an ordinary term. It fails
 * closed: no activities, text that is empty once normalised, or an
 * activity matching neither a sector nor an ordinary term, is `unsure`,
 * and the whole is `not-regulated` only when every activity was read and
 * matched an ordinary term.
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

function read(input: unknown) {
  const p = Input.safeParse(input);
  if (!p.success) {
    return marketingRefuse("invalid-input", "The input is not valid.");
  }
  if (p.data.activities.length > MAX_ACTIVITIES) {
    return marketingRefuse("too-many-activities",
      "The licence lists too many activities to read.");
  }
  const table = MarketingRegulatedTable.safeParse(p.data.table);
  if (!table.success) {
    return marketingRefuse("invalid-table", "The table is not valid.");
  }
  if (p.data.activities.some((a) => typeof a === "string" && a.length > 2000)) {
    return marketingRefuse("invalid-input", "An activity is too long.");
  }
  const activities = p.data.activities.map((a, i) =>
    readActivity(a, i, table.data));
  const has = (v: string) => activities.some((a) => a.verdict === v);
  const overall: MarketingActivityVerdict["verdict"] = has("prohibited")
    ? "prohibited" : has("regulated") ? "regulated"
    : activities.length === 0 || has("unsure") ? "unsure" : "not-regulated";
  const sectors = [...new Set(activities.flatMap((a) => a.sectors))].sort();
  return { ok: true as const, overall, sectors, activities };
}
