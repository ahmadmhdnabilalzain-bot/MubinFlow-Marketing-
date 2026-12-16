// The gates the council's code holds (LEDGER 4le, 4lc): only fixed
// facts are checked on a draft, never taste. Then the pick of five:
// by backers, within the floors the concept contract sets.
import {
  MARKETING_COUNCIL_PICKS, MARKETING_PRODUCT_LED_MIN,
  MARKETING_SCREEN_MAX, MARKETING_STATEMENTS_MIN,
  type MarketingCouncilDraft, type MarketingCouncilInput,
  type MarketingCouncilReview,
} from "@payroll/contract";

const norm = (v: string) => v.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,
  " ").trim();
const AI = /\bAI\b|artificial intelligence/i;
const CLAIM = new RegExp("\\b(certified|compliant|accredited|"
  + "regulator[- ]approved|guaranteed|number one|no\\.? ?1|best in)\\b",
"i");

/** Why a draft breaks a fixed fact; [] when it holds. */
export function draftProblems(d: Omit<MarketingCouncilDraft, "id"
  | "drafter">, i: MarketingCouncilInput): string[] {
  const out: string[] = [];
  for (const k of ["headline", "message"] as const) {
    if (AI.test(d[k])) out.push(`the ${k} says AI`);
    if (CLAIM.test(d[k])) out.push(`the ${k} makes a claim`);
  }
  if (!i.statements.some((s) => s.id === d.statement)) {
    out.push(`${d.statement} is not a statement of the strategy`);
  }
  for (const c of d.cites) {
    if (!i.core.ruleIds.includes(c)) {
      out.push(`${c} is not an item of the core`);
    }
  }
  const known = new Set(i.screens.map(norm));
  if (d.shows !== "none") {
    if (d.screenIds.length === 0) out.push("it shows the product and "
      + "names nothing");
    if (!d.sampleLabelled) out.push("sample data is not labelled");
  }
  for (const s of d.screenIds) {
    if (!known.has(norm(s))) out.push(`${s} is not a given screen`);
  }
  return out;
}

type Ranked = { draft: MarketingCouncilDraft; backers: string[];
  score: number };

/** Backers and a rank score for each draft; a drafter's own back does
 * not count. A review's backs are draft ids, best first. */
export function tally(drafts: MarketingCouncilDraft[],
  reviews: MarketingCouncilReview[]): Ranked[] {
  const by = new Map<string, Ranked>(drafts.map((draft) =>
    [draft.id, { draft, backers: [], score: 0 }]));
  for (const r of reviews) {
    new Set(r.backs).forEach((id) => {
      const hit = by.get(id);
      if (!hit || hit.draft.drafter === r.member) return;
      const at = r.backs.indexOf(id);
      hit.backers.push(r.member);
      hit.score += MARKETING_COUNCIL_PICKS - at;
    });
  }
  return [...by.values()].sort((a, b) => b.backers.length
    - a.backers.length || b.score - a.score
    || a.draft.id.localeCompare(b.draft.id));
}

const led = (d: MarketingCouncilDraft) => d.shows !== "none";

/** Whether `chosen` can still grow into a set that meets the floors. */
function feasible(chosen: MarketingCouncilDraft[], software: boolean):
  boolean {
  const left = MARKETING_COUNCIL_PICKS - chosen.length;
  const said = new Set(chosen.map((d) => d.statement)).size;
  const shown = chosen.filter(led).length;
  return said + left >= MARKETING_STATEMENTS_MIN
    && (!software || shown + left >= MARKETING_PRODUCT_LED_MIN);
}

/** Whether `d` repeats a headline or message, or a screen too often. */
function clashes(chosen: MarketingCouncilDraft[], d: MarketingCouncilDraft):
  boolean {
  if (chosen.some((c) => norm(c.headline) === norm(d.headline)
    || norm(c.message) === norm(d.message)
    || norm(c.idea) === norm(d.idea) || norm(c.hero) === norm(d.hero)
    || norm(c.layout) === norm(d.layout))) return true;
  return d.screenIds.some((s) => chosen.filter((c) =>
    c.screenIds.map(norm).includes(norm(s))).length >= MARKETING_SCREEN_MAX);
}

/** The five, taken in rank order, skipping a draft that repeats one
 * chosen or would make the floors out of reach. Fewer than five when
 * the drafts cannot make a set: the council then refuses. */
export function choose(ranked: Ranked[], software: boolean): Ranked[] {
  const out: Ranked[] = [];
  for (const r of ranked) {
    if (out.length === MARKETING_COUNCIL_PICKS) break;
    const next = [...out.map((o) => o.draft), r.draft];
    if (!clashes(out.map((o) => o.draft), r.draft)
      && feasible(next, software)) out.push(r);
  }
  return out;
}
