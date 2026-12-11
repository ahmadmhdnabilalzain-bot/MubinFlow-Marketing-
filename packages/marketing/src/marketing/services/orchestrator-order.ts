// The order of open steps follows the documents' needs, not the order
// a stage lists them in; and an assessment is made only for a service
// the client has in scope (the signed brief or order). An unsold
// assessment is no step, and no plan waits for it.
import {
  MARKETING_LIFECYCLE, type MarketingServiceId,
} from "@payroll/contract";
import type { MarketingHaveDoc } from "@payroll/engine/marketing";

type Row = { needs: readonly { artifact: string }[];
  needsWhen?: readonly { artifact: string }[] };
const LIFE = MARKETING_LIFECYCLE as unknown as Record<string, Row>;

/** Every document one is built on, whatever its stage. */
function needsOf(a: string): string[] {
  const row = LIFE[a];
  return row === undefined ? []
    : [...row.needs, ...(row.needsWhen ?? [])].map((n) => n.artifact);
}

/** How many documents deep a document stands: 0 for one that needs none. */
function depth(a: string, seen: ReadonlySet<string>,
  memo: Map<string, number>): number {
  const known = memo.get(a);
  if (known !== undefined) return known;
  if (seen.has(a)) return 0;
  const next = new Set(seen).add(a);
  const d = needsOf(a).reduce((m, n) =>
    Math.max(m, 1 + depth(n, next, memo)), 0);
  memo.set(a, d);
  return d;
}

/** The steps with each one after every document it needs; steps with
 * nothing between them keep the order they came in. */
export function marketingByDependency<T extends { artifact: string }>(
  steps: readonly T[]): T[] {
  const memo = new Map<string, number>();
  return steps.map((s, i) => ({ s, i,
    d: depth(s.artifact, new Set(), memo) }))
    .sort((x, y) => x.d - y.d || x.i - y.i).map((x) => x.s);
}

const CONTENT: readonly MarketingServiceId[] = ["organic-social", "paid",
  "email-and-messaging", "website", "search-optimisation",
  "conversion"] as MarketingServiceId[];

/** The services that make an assessment worth making: one of them in
 * scope is enough. */
const SOLD_BY: Record<string, readonly MarketingServiceId[]> = {
  "assessment-social": ["organic-social"] as MarketingServiceId[],
  "assessment-paid": ["paid"] as MarketingServiceId[],
  "assessment-search": ["search-optimisation", "search-keywords",
    "paid-search"] as MarketingServiceId[],
  "assessment-conversion": ["conversion"] as MarketingServiceId[],
  "assessment-lifecycle": ["email-and-messaging"] as MarketingServiceId[],
  "assessment-website": ["website"] as MarketingServiceId[],
  "assessment-copy": CONTENT, "assessment-design": CONTENT,
  "assessment-arabic": CONTENT,
};

/** False for an assessment of a service the client has not bought. A
 * document that is no assessment is never unsold; no scope (null: no
 * budget entered yet) leaves every assessment sold. */
export function marketingAssessmentSold(artifact: string,
  scope: readonly MarketingServiceId[] | null): boolean {
  const by = SOLD_BY[artifact];
  return by === undefined || scope === null
    || by.some((s) => scope.includes(s));
}

/** The steps, less those of an assessment for an unsold service. */
export function marketingDropUnsoldSteps<T extends { artifact: string }>(
  steps: readonly T[],
  scope: readonly MarketingServiceId[] | null): T[] {
  return steps.filter((s) => marketingAssessmentSold(s.artifact, scope));
}

/** What the engine is told is on file: each unsold assessment stands as
 * signed off, in this reading only, so a plan that needs all the
 * assessments waits only for those that were sold. Nothing is stored. */
export function marketingWaiveUnsold<
  H extends { artifact: string }>(have: readonly H[],
  scope: readonly MarketingServiceId[] | null): (H | MarketingHaveDoc)[] {
  const waived = Object.keys(SOLD_BY).filter((a) =>
    !marketingAssessmentSold(a, scope)
    && !have.some((h) => h.artifact === a));
  return [...have, ...waived.map((artifact) => ({
    artifact, version: 1, status: "signed-off",
    clientApproved: false, reviewedBy: [], carriesArabic: false,
    approved: false } as unknown as MarketingHaveDoc))];
}
