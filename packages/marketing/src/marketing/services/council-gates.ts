// The gates the council's code holds (LEDGER 4le, 4lc): only fixed
// facts are checked on a draft, never taste. Then the pick of five:
// by backers, within the floors the concept contract sets.
import {
  marketingConceptBrandProblems, MARKETING_COUNCIL_PICKS,
  MARKETING_SCREEN_MAX, type MarketingBrandKept, MARKETING_STATEMENTS_MIN,
  type MarketingCouncilDraft, type MarketingCouncilInput,
  type MarketingCouncilReview,
} from "@payroll/contract";

import {
  familyDraftProblems, reworkDraftProblems,
} from "./council-family";

const norm = (v: string) => v.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,
  " ").trim();
const AI = /\bAI\b|artificial intelligence/i;
const CLAIM = new RegExp("\\b(certified|compliant|accredited|"
  + "regulator[- ]approved|guaranteed|number one|no\\.? ?1|best in)\\b",
"i");

/** Why a draft breaks a fixed fact; [] when it holds. */
export function draftProblems(d: Omit<MarketingCouncilDraft, "id"
  | "drafter">, i: MarketingCouncilInput, kept: MarketingBrandKept):
  string[] {
  const out: string[] = marketingConceptBrandProblems(
    { id: "draft", palette: d.palette, logo: d.logo }, kept)
    .map((m) => m.replace(/^concept draft: /, ""));
  for (const k of ["headline", "message"] as const) {
    if (AI.test(d[k])) out.push(`the ${k} says AI`);
    if (CLAIM.test(d[k])) out.push(`the ${k} makes a claim`);
  }
  if (!i.statements.some((s) => s.id === d.statement)) {
    out.push(`${d.statement} is not a statement of the strategy`);
  }
  out.push(...familyDraftProblems(d, i), ...reworkDraftProblems(d, i));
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

/** Why a draft breaks a fixed fact or the deal of its slot: the fixed
 * facts, the statement given and a screen outside the slot's own. */
export function slotProblems(d: Omit<MarketingCouncilDraft, "id"
  | "drafter">, i: MarketingCouncilInput, kept: MarketingBrandKept,
given: string | undefined, own: readonly string[]): string[] {
  const off = own.length === 0 ? [] : d.screenIds.filter((x) =>
    !own.includes(x));
  return [...draftProblems(d, i, kept), ...(d.statement === given
    ? [] : [`${d.statement} is not the statement given (${given})`]),
  ...(off.length === 0 ? [] : [`${off.join(", ")} is not a screen `
    + "dealt to this concept"])];
}

export type Ranked = { draft: MarketingCouncilDraft; backers: string[];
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

/** Whether `chosen` can still grow into a set that meets the floor of
 * three different statements. */
function feasible(chosen: MarketingCouncilDraft[]): boolean {
  const left = MARKETING_COUNCIL_PICKS - chosen.length;
  return new Set(chosen.map((d) => d.statement)).size + left
    >= MARKETING_STATEMENTS_MIN;
}

const design = (d: MarketingCouncilDraft) =>
  `${d.layout.map(norm).join(">")}|${[...d.palette].sort().join(",")}`;

const words = (t: string) => new Set(norm(t).split(" ")
  .filter((w) => w.length > 3));

/** Whether two lines say nearly the same: half their words are shared. */
export function similar(a: string, b: string): boolean {
  const x = words(a);
  const y = words(b);
  const both = [...x].filter((w) => y.has(w)).length;
  return both / Math.max(1, x.size + y.size - both) >= SIMILAR;
}
const SIMILAR = 0.45;

/** Whether `d` repeats a headline, message, belief, idea, hero, strategy
 * statement or whole design of one chosen (the owner's rule: the five
 * are totally different), or says nearly the same, or a screen too often. */
function clashes(chosen: MarketingCouncilDraft[], d: MarketingCouncilDraft):
  boolean {
  if (chosen.some((c) => norm(c.headline) === norm(d.headline)
    || norm(c.message) === norm(d.message)
    || norm(c.leadBelief) === norm(d.leadBelief)
    || norm(c.centralIdea) === norm(d.centralIdea)
    || c.statement === d.statement
    || similar(c.centralIdea, d.centralIdea)
    || similar(c.leadBelief, d.leadBelief)
    || similar(c.message, d.message)
    || norm(c.heroTreatment) === norm(d.heroTreatment)
    || design(c) === design(d))) return true;
  return d.screenIds.some((s) => chosen.filter((c) =>
    c.screenIds.map(norm).includes(norm(s))).length >= MARKETING_SCREEN_MAX);
}

/** The five, taken in rank order, skipping a draft that repeats one
 * chosen or would make the floor out of reach. Fewer than five when the
 * drafts cannot make a set: the council then refuses. */
export function choose(ranked: Ranked[]): Ranked[] {
  const out: Ranked[] = [];
  for (const r of ranked) {
    if (out.length === MARKETING_COUNCIL_PICKS) break;
    const next = [...out.map((o) => o.draft), r.draft];
    if (!clashes(out.map((o) => o.draft), r.draft) && feasible(next)) {
      out.push(r);
    }
  }
  return out;
}
