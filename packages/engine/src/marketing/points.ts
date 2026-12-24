// The rules of the points of a review: what a reviewer may block on,
// how it answers for its own earlier points, how a revision carries the
// ledger forward and which agreed reviewers need not be asked again.
// Pure: the host reads the stored versions and passes what it finds.
import type {
  MarketingEnvelope, MarketingLedgerPoint, MarketingPoint,
} from "@payroll/contract";
import { marketingPassRefusal } from "@payroll/contract";
import { done, no } from "./status-core";
import type { MarketingMoveContext as Ctx, Out } from "./status-core";
import type { MarketingMove } from "./status-moves";

type Review = Extract<MarketingMove, { kind: "review" }>;
type Ledger = readonly MarketingLedgerPoint[];

/** The returns after which the next step is the signer's alone. */
export const MARKETING_RETURNS_TO_SIGNER = 2;
/** The return that raises an escalation to the signer's lead. */
export const MARKETING_RETURNS_TO_LEAD = 3;
/** The grounds on which a new blocking point may stand after round one. */
const LATER = ["fact", "rule", "revision"];

/** Whether the document has been returned: a later round. */
export const marketingLaterRound = (e: MarketingEnvelope): boolean =>
  (e.returns ?? 0) > 0;

/** Whether the next step of this version is the signer's alone. */
export const marketingSignerOnly = (e: { returns?: number | undefined }) =>
  (e.returns ?? 0) >= MARKETING_RETURNS_TO_SIGNER;

const isOpen = (p: MarketingLedgerPoint) => p.state === "open";

function closeProblem(c: Ctx, m: Review, ledger: Ledger): Out | null {
  const mine = ledger.filter((p) => p.by === m.by
    && p.kind === "blocking" && isOpen(p)).map((p) => p.id);
  const shut = (m.closes ?? []).map((x) => x.point);
  const odd = shut.filter((id) => !mine.includes(id));
  if (odd.length > 0) {
    return no("point-unknown", `${odd.join(", ")} is not an open blocking `
      + `point of ${m.by}.`);
  }
  const left = mine.filter((id) => !shut.includes(id));
  return left.length === 0 ? null : no("points-unclosed", `${m.by} closes `
    + `each earlier blocking point first: ${left.join(", ")}.`);
}

function groundProblem(c: Ctx, p: MarketingPoint, later: boolean): Out | null {
  if (p.kind !== "blocking") return null;
  if (!later && p.ground === "revision") {
    return no("ground-refused", `${p.id}: nothing has been revised yet.`);
  }
  if (later && !LATER.includes(p.ground ?? "")) {
    return no("ground-refused", `${p.id}: in a later round a new blocking `
      + "point rests on a fault the revision brought in, or on a fault "
      + "of fact or of rule; make it a note otherwise.");
  }
  if (p.ground === "revision" && !(c.env.changed ?? [])
    .includes(p.section ?? "")) {
    return no("ground-refused", `${p.id}: it names no section this `
      + "version changed.");
  }
  return null;
}

function newProblem(c: Ctx, m: Review, ledger: Ledger): Out | null {
  const later = marketingLaterRound(c.env);
  const used = new Set(ledger.map((p) => p.id));
  for (const p of m.points ?? []) {
    if (used.has(p.id)) {
      return no("point-duplicate", `${p.id} is already a point of this `
        + "document.");
    }
    const g = groundProblem(c, p, later);
    if (g) return g;
  }
  return null;
}

/** The verdict that follows from the points. */
function derived(m: Review): "agree" | "change" {
  const blocks = (m.points ?? []).some((p) => p.kind === "blocking");
  const kept = (m.closes ?? []).some((x) => x.how === "not-fixed");
  return blocks || kept ? "change" : "agree";
}

function afterReview(env: MarketingEnvelope, m: Review): Ledger {
  const shut = new Map((m.closes ?? []).map((x) => [x.point, x.how]));
  const old = (env.ledger ?? []).map((p): MarketingLedgerPoint => {
    const how = shut.get(p.id);
    if (how === undefined) return p;
    if (how === "not-fixed") return { ...p, notFixed: (p.notFixed ?? 0) + 1 };
    return { ...p, state: how === "fixed" ? "fixed" : "withdrawn",
      closedBy: m.by, closedIn: env.version };
  });
  const added = (m.points ?? []).map((p): MarketingLedgerPoint => ({
    ...p, by: m.by, version: env.version, state: "open" }));
  return [...old, ...added];
}

/** A review of the version: its points checked, the verdict worked out
 * from them, the ledger brought up to date. */
export function marketingReviewPoints(c: Ctx, m: Review): Out {
  const ledger = c.env.ledger ?? [];
  const bad = closeProblem(c, m, ledger) ?? newProblem(c, m, ledger);
  if (bad) return bad;
  const want = derived(m);
  if (m.verdict !== undefined && m.verdict !== "object"
    && m.verdict !== want) {
    return no("verdict-mismatch", `The points make this review ${want}, `
      + `not ${m.verdict}.`);
  }
  const { kind: _k, ...rest } = m;
  const review = { ...rest, verdict: m.verdict ?? want };
  const unscored = review.verdict === "agree"
    ? marketingPassRefusal(c.env.artifact, m.scores) : null;
  if (unscored) return no("rubric-scores", unscored);
  return done(c.env, { reviews: [...c.env.reviews, review],
    ledger: afterReview(c.env, m) as MarketingLedgerPoint[] });
}

/** The ledger as a signer's pass leaves it: each open point of the
 * reviewers recorded; the signer's own points closed by the pass. Null
 * with the ids missing when an open point is not recorded. */
export function marketingSignPoints(env: MarketingEnvelope, by: string,
  recorded: readonly string[]):
  { ledger: MarketingLedgerPoint[] } | { missing: string[] } {
  const ledger = env.ledger ?? [];
  const missing = ledger.filter((p) => isOpen(p) && p.by !== by
    && !recorded.includes(p.id)).map((p) => p.id);
  if (missing.length > 0) return { missing };
  return { ledger: ledger.map((p): MarketingLedgerPoint => !isOpen(p) ? p
    : p.by === by ? { ...p, state: "fixed", closedBy: p.by,
      closedIn: env.version } : { ...p, state: "recorded" }) };
}

/** The signer's own points of a return: each open item is a blocking
 * point the maker answers, and the return is counted. The signer's
 * earlier points are closed by it: what is still wrong is said again. */
export function marketingReturnPoints(env: MarketingEnvelope, by: string,
  items: readonly string[]): Partial<MarketingEnvelope> {
  const n = (env.returns ?? 0) + 1;
  const own = items.map((t, i): MarketingLedgerPoint => ({
    id: `s${n}-${i + 1}`, by: by as MarketingLedgerPoint["by"],
    version: env.version, text: t.slice(0, 300),
    rule: "the signer's return", kind: "blocking", state: "open" }));
  const old = (env.ledger ?? []).map((p): MarketingLedgerPoint =>
    isOpen(p) && p.by === by ? { ...p, state: "fixed", closedBy: p.by,
      closedIn: env.version } : p);
  return { returns: n, ledger: [...old, ...own] };
}

const same = (a: unknown, b: unknown) => JSON.stringify(a)
  === JSON.stringify(b);

/** The sections whose content differs between two bodies. */
export function marketingChangedSections(before: unknown,
  after: unknown): string[] {
  const a = (before ?? {}) as Record<string, unknown>;
  const b = (after ?? {}) as Record<string, unknown>;
  return [...new Set([...Object.keys(a), ...Object.keys(b)])]
    .filter((k) => !same(a[k], b[k])).sort();
}

/** The ids of the open blocking points the maker has not answered. */
export function marketingUnanswered(before: MarketingEnvelope,
  answered: readonly string[]): string[] {
  return (before.ledger ?? []).filter((p) => isOpen(p)
    && p.kind === "blocking" && !answered.includes(p.id)).map((p) => p.id);
}

/** The ids an answers table names that are not open blocking points. */
export function marketingStrayAnswers(before: MarketingEnvelope,
  answered: readonly string[]): string[] {
  const open = (before.ledger ?? []).filter((p) => isOpen(p)
    && p.kind === "blocking").map((p) => p.id);
  return answered.filter((id) => !open.includes(id));
}

/** What a returned version passes to the next: the ledger, the count of
 * returns, the sections changed and the reviews that still stand. A
 * reviewer who agreed is carried over only when no changed section is
 * one its points named or its department rests on; a review that names
 * neither is in doubt, and the reviewer is asked again. */
export function marketingCarryOver(before: MarketingEnvelope,
  changed: readonly string[], date: string):
  Pick<MarketingEnvelope, "reviews"> & Partial<MarketingEnvelope> {
  const ledger = before.ledger ?? [];
  const stand = before.reviews.filter((r) => {
    if (r.verdict !== "agree") return false;
    const named = new Set([...(r.touches ?? []), ...ledger
      .filter((p) => p.by === r.by && p.section !== undefined)
      .map((p) => p.section as string)]);
    return named.size > 0 && !changed.some((s) => named.has(s));
  }).map((r) => ({ ...r, date: date < r.date ? r.date : date,
    carried: r.carried ?? before.version }));
  return { reviews: stand, ledger: [...ledger], changed: [...changed],
    returns: before.returns ?? 0 };
}
