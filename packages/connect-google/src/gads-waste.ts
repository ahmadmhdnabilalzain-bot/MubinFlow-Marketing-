// A search-term waste report: terms that cost money and did nothing,
// terms whose words show the wrong intent, and brand words leaking
// into campaigns that are not the brand campaign. It reads rows the
// connector already returned (toTerm) and proposes negatives; it
// changes nothing. A term that converted is never proposed.
import type { Match } from "./gads-plan";

export type TermRow = { term: string; campaignId: string;
  adGroupId: string; cost: number; clicks: number;
  conversions: number; currency: string };
export type WasteContext = {
  /** The client's own brand words, lower case. */
  brand: string[];
  /** Campaigns that are meant to hold brand searches. */
  brandCampaigns: string[];
  /** Words that show intent the offer cannot meet. */
  unwanted?: string[];
  /** Spend at which a term with no conversion counts as waste. */
  minCost: number; minClicks?: number;
};
export type Reason = "no-conversion" | "irrelevant-intent"
  | "brand-leak";
export type Proposal = { text: string; match: Match; level: "campaign";
  campaignId: string; reason: Reason; because: string; saves: number };
export type WasteReport = { currency: string; spendRead: number;
  wasted: number; share: number; flagged: number;
  proposals: Proposal[]; notes: string[] };

/** Words that rarely mean a buyer, a starting list to change. */
export const UNWANTED_DEFAULT = ["free", "jobs", "job", "salary",
  "course", "courses", "tutorial", "pdf", "diy", "template", "reddit",
  "vacancy", "careers", "wikipedia", "meaning", "definition"];

const words = (t: string) => t.toLowerCase().split(/[^\p{L}\p{N}]+/u)
  .filter(Boolean);

function hit(term: string, list: string[]): string | null {
  const w = new Set(words(term));
  const flat = term.toLowerCase();
  return list.find((x) => x.includes(" ") ? flat.includes(x)
    : w.has(x)) ?? null;
}

function judge(r: TermRow, c: WasteContext, won: TermRow[]):
Omit<Proposal, "level" | "campaignId" | "saves"> | null {
  if (r.conversions > 0) return null;
  const brand = hit(r.term, c.brand);
  if (brand && !c.brandCampaigns.includes(r.campaignId)) {
    return { text: r.term, match: "EXACT", reason: "brand-leak",
      because: `holds the brand word "${brand}" but sits outside a `
        + "brand campaign; the brand campaign should own it" };
  }
  const bad = hit(r.term, c.unwanted ?? UNWANTED_DEFAULT);
  // a word that a converting search of the campaign holds is not
  // stopped: a phrase negative would stop that search as well
  const safe = bad !== null && !won.some((w) => hit(w.term, [bad]));
  if (bad && safe && !brand) {
    return { text: bad, match: "PHRASE", reason: "irrelevant-intent",
      because: `"${bad}" shows intent the offer does not meet` };
  }
  const quiet = r.cost >= c.minCost && r.clicks >= (c.minClicks ?? 5);
  return quiet && !brand ? { text: r.term, match: "EXACT",
    reason: "no-conversion", because: `${r.clicks} clicks and `
      + `${r.cost.toFixed(2)} spent, no conversion` } : null;
}

/** The report; proposals are merged by text so a word is said once. */
export function wasteReport(rows: TermRow[], c: WasteContext):
WasteReport {
  const cur = rows[0]?.currency ?? "";
  const by = new Map<string, Proposal>();
  const won = new Map<string, TermRow[]>();
  for (const r of rows) {
    if (r.conversions > 0) won.set(r.campaignId,
      [...(won.get(r.campaignId) ?? []), r]);
  }
  for (const r of rows) {
    const j = judge(r, c, won.get(r.campaignId) ?? []);
    if (!j) continue;
    const key = `${r.campaignId}|${j.match}|${j.text}`;
    const old = by.get(key);
    by.set(key, old ? { ...old, saves: old.saves + r.cost }
      : { ...j, level: "campaign", campaignId: r.campaignId,
        saves: r.cost });
  }
  const proposals = [...by.values()].sort((a, b) => b.saves - a.saves);
  const spend = rows.reduce((s, r) => s + r.cost, 0);
  const wasted = proposals.reduce((s, p) => s + p.saves, 0);
  const notes = ["Proposals only: a negative stops all matching "
    + "searches, so a person approves each one.",
  `Saves is spend already seen on the term, not a forecast.`];
  if (rows.length === 0) notes.push("No search terms were given.");
  if (new Set(rows.map((r) => r.currency)).size > 1) notes.push(
    "More than one currency was given; totals are not meaningful.");
  return { currency: cur, spendRead: spend, wasted,
    share: spend > 0 ? wasted / spend : 0, flagged: proposals.length,
    proposals, notes };
}
