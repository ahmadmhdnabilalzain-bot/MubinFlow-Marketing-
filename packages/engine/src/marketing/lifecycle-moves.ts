import { marketingDraftJudge } from "./draft-judge";
import { marketingShowerOf } from "./shower";
import {
  MARKETING_ACTION_CLASSES,
  MARKETING_ARABIC_REVIEWER as ED,
} from "@payroll/contract";
import type { MarketingAgentId, MarketingArtifactId }
  from "@payroll/contract";
import {
  marketingApprovalRequired,
  marketingCatalogueEntry,
  marketingIsPaidArtifact,
  marketingLifecycleRow,
  marketingPaidReason,
  marketingScreenOf,
  marketingServiceOf,
} from "./common";
import type {
  MarketingCatalogueEntry,
  MarketingLifecycleRow,
  MarketingScreenId,
} from "./common";
import { marketingSignerOnly } from "./points";
import { marketingStandingCovers } from "./standing-cover";
import type { MarketingMove } from "./status";

/** One next step: a move or a start, and who makes it. An agent takes
 * its own steps; a person acts on a screen, and `person` says which
 * kind of person. */
export type MarketingStep = {
  kind: Exclude<MarketingMove["kind"],
    "client-return" | "source-corrected"> | "start";
  artifact: MarketingArtifactId;
  version: number;
  /** The period of the document the step is on or starts. */
  period?: string;
  /** The week or the thing (slot, campaign, event) it is made for. */
  key?: string;
  by: MarketingAgentId | "person" | "client";
  /** On a sign-off: the reviewers of the row not asked, because the
   * client's scope excuses them. The signer's words say who. */
  excused?: string[];
  /** The assumed brief fields the document rests on: it is written
   * and shown as provisional, never released as final. */
  provisional?: string[];
  person?: "client";
  screen?: MarketingScreenId;
  standing?: string;
};

/** A document that cannot move, and why. */
export type MarketingBlocked = {
  artifact?: MarketingArtifactId;
  /** Which trigger it is, by its place in the list given. */
  trigger?: number;
  version?: number;
  period?: string;
  key?: string;
  /** The brief fields still "not known" that this document waits for,
   * or the assumed fields that keep it provisional. */
  fields?: string[];
  why: string;
};

/** What a document is, and what the client's state is. */
export type MarketingMoveDoc = {
  artifact: MarketingArtifactId;
  version: number;
  status: string;
  clientApproved: boolean;
  period?: string | undefined;
  key?: string | undefined;
  reviewedBy?: readonly string[] | undefined;
  approved?: boolean | undefined;
  /** A seat other than the maker passed this version by score. */
  passed?: boolean | undefined;
  /** The row's own reviewers asked for on this document. */
  requiredReviewers?: readonly string[] | undefined;
  /** True when this document carries Arabic. */
  carriesArabic?: boolean | undefined;
  /** How many times the document has been returned. */
  returns?: number | undefined;
};
/** The facts a move is judged by. */
export type MarketingMoveFactsIn = {
  client: string;
  today: string;
  level: 0 | 1 | 2;
  hold?: "no-plan" | "paused" | undefined;
  scope: readonly string[];
  /** The sector's verdict on advertising; missing is unknown. */
  paidAdvertising?: string | undefined;
  /** With no plan: the documents that lead to the first plan. */
  closure?: ReadonlySet<string> | undefined;
  major: boolean;
  requiredReviewers?: readonly string[] | undefined;
  standing?: readonly unknown[] | undefined;
};
type D = MarketingMoveDoc;
type F = MarketingMoveFactsIn;
type Entry = MarketingCatalogueEntry;
type Row = MarketingLifecycleRow;
type Out = MarketingStep[];

const at = (d: D) => ({ ...(d.period === undefined ? {}
  : { period: d.period }), ...(d.key === undefined ? {} : { key: d.key }) });
const step = (d: D, kind: MarketingStep["kind"], by: MarketingStep["by"]):
  MarketingStep => ({ kind, artifact: d.artifact, version: d.version,
  ...at(d), by });
const person = (d: D, kind: "release" | "client-approve",
  standing?: string): MarketingStep => ({
  ...step(d, kind, kind === "release" ? "person" : "client"),
  person: "client", screen: marketingScreenOf(d.artifact),
  ...(standing === undefined ? {} : { standing }) });

function inReview(d: D, e: Entry, f: F): Out {
  const done: readonly string[] = d.reviewedBy ?? [];
  const asked: readonly string[] = d.requiredReviewers ?? f.requiredReviewers
    ?? e.reviewers;
  // What the editor wrote needs no review of its Arabic by the editor.
  const own = e.producer === ED;
  const row = e.reviewers.filter((r) => asked.includes(r)
    && !(r === ED && (own || d.carriesArabic !== true)));
  // The editor is asked only where the row lists it: Arabic in a
  // working paper asks nothing of it.
  // After two returns the reviewers are not asked again; only the
  // editor, whose review the host itself needs, may still be.
  const left = row.filter((r) => !done.includes(r));
  const pending = marketingSignerOnly(d) ? left.filter((r) => r === ED)
    : left;
  if (pending.length > 0) return pending.map((r) => step(d, "review", r));
  if (e.signOff === null) return [];
  const excused = e.reviewers.filter((r) => r !== ED && !asked.includes(r));
  return [{ ...step(d, "sign-off", e.signOff),
    ...(excused.length === 0 ? {} : { excused }) }];
}

/** The agent that shows a document to the client (see `shower.ts`). */
function show(d: D, e: Entry): Out {
  const by = marketingShowerOf(e);
  return by === null ? [] : [step(d, "show", by)];
}

function release(d: D, e: Entry, r: Row, f: F): Out {
  if (r.releasedBy === "show") return show(d, e);
  if (r.releasedBy === "agent") {
    return r.releaseSeat === undefined ? []
      : [step(d, "release", r.releaseSeat as MarketingAgentId)];
  }
  if (r.clientApproval === "none" || d.clientApproved) {
    return [person(d, "release")];
  }
  const cover = r.clientApproval === "unless-standing"
    ? marketingStandingCovers({ artifact: d.artifact, client: f.client,
      level: f.level, today: f.today,
      records: (f.standing ?? []) as never[], waivedBy: r.waivedBy })
    : null;
  return cover?.ok === true ? [person(d, "release", cover.record)]
    : [person(d, "client-approve")];
}

function signedOff(d: D, e: Entry, r: Row, f: F): Out {
  if (marketingApprovalRequired(e, f.major) && !d.approved && e.approval) {
    return [step(d, "approve", e.approval.by)];
  }
  return r.release ? release(d, e, r, f) : [];
}

/** What the document would take next, before scope and level. */
export function marketingMovesOf(d: D, f: F): MarketingStep[] {
  try {
    return movesOf(d, f);
  } catch {
    return [];
  }
}

/** The judge's scored review and the row's own reviewers come before
 * anything else a signer-less client document takes; a review that does
 * not agree sends it back (status.ts). */
function scoreSteps(d: D, e: Entry): Out | null {
  const judge = marketingDraftJudge(d.artifact, e.producer);
  const open = d.status === "draft" || d.status === "in-review";
  if (judge === null || !open) return null;
  const done = d.reviewedBy ?? [];
  const row = e.reviewers.filter((r) => r !== e.producer
    && !(r === ED && d.carriesArabic !== true));
  const left = [...new Set([judge, ...row])].filter((r) => !done.includes(r));
  if (left.length > 0) return left.map((r) => step(d, "review", r));
  return d.passed === true ? null : [];
}

function movesOf(d: D, f: F): MarketingStep[] {
  const e = marketingCatalogueEntry(d.artifact);
  const r = marketingLifecycleRow(d.artifact);
  if (!e || !r) return [];
  const waits = scoreSteps(d, e);
  if (waits) return waits;
  switch (d.status) {
    case "draft":
    case "changes-requested":
      if (e.signOff !== null || (d.status === "changes-requested"
        && marketingDraftJudge(d.artifact, e.producer) !== null)) {
        return [step(d, "submit", e.producer)];
      }
      return d.status === "draft" && r.release ? release(d, e, r, f) : [];
    case "in-review": return inReview(d, e, f);
    case "signed-off": return signedOff(d, e, r, f);
    default: return [];
  }
}

const CLIENT_SIDE: readonly string[] = ["client-approve", "release"];
const DRAFTING: readonly string[] = ["submit", "review", "sign-off", "show"];


/** The reason a document waiting to be shown has no step. */
function unshown(d: D): string | null {
  const e = marketingCatalogueEntry(d.artifact);
  const r = marketingLifecycleRow(d.artifact);
  const ready = d.status === "signed-off"
    || (d.status === "draft" && e?.signOff === null);
  if (!e || r?.releasedBy !== "show" || !r.release || !ready) return null;
  const owners: string[] = [e.producer];
  const cons = e.consumers as "all" | readonly string[];
  if (cons === "all" || cons.includes("account-manager")) {
    owners.push("account-manager");
  }
  const mine = MARKETING_ACTION_CLASSES.filter((c) =>
    owners.includes(c.owner) && c.kind === "shown-to-client");
  return mine.length === 0
    ? "No class lets the producer show this document."
    : "The class that shows this document is outside the product.";
}

function waiting(steps: readonly MarketingStep[]): string {
  return steps.map((s) => `${s.kind} by ${s.by}`).join(", ");
}

/** The steps a document may take, and what holds it back: out of scope
 * keeps only a person's own steps (an agent's, a show included, waits),
 * level 0 keeps drafting (and, with no plan, the approval and release of
 * every document that leads to the first plan). */
export function marketingMovesFor(d: D, f: F):
  { steps: MarketingStep[]; blocked: MarketingBlocked[] } {
  try {
    return movesFor(d, f);
  } catch {
    return { steps: [], blocked: [] };
  }
}

function movesFor(d: D, f: F):
  { steps: MarketingStep[]; blocked: MarketingBlocked[] } {
  const all = marketingMovesOf(d, f);
  const id = { artifact: d.artifact, version: d.version, ...at(d) };
  const product = marketingCatalogueEntry(d.artifact)?.inProduct === true;
  const service = marketingServiceOf(d.artifact);
  const inScope = service !== undefined && f.scope.includes(service);
  const blocked: MarketingBlocked[] = [];
  const barred = marketingIsPaidArtifact(d.artifact)
    ? marketingPaidReason(f.paidAdvertising) : null;
  if (barred !== null) {
    if (all.length > 0) {
      blocked.push({ ...id, why: `out of scope: ${barred}; it was waiting `
        + `for ${waiting(all)}` });
    }
    return { steps: [], blocked };
  }
  const stuck = product && all.length === 0 ? unshown(d) : null;
  if (stuck !== null) blocked.push({ ...id, why: stuck });
  let keep = product ? all : [];
  if (!product && all.length > 0) {
    blocked.push({ ...id, why: "outside the product: it was waiting for "
      + waiting(all) });
  }
  if (product && !inScope) {
    keep = all.filter((s) => CLIENT_SIDE.includes(s.kind)
      && s.person === "client");
    const lost = all.filter((s) => !keep.includes(s));
    if (lost.length > 0) {
      blocked.push({ ...id, why: "out of scope: it was waiting for "
        + waiting(lost) });
    }
  }
  if (f.level === 0) {
    const open = f.hold === "no-plan"
      && f.closure?.has(d.artifact) === true;
    const allowed = (s: MarketingStep) => DRAFTING.includes(s.kind)
      || (open && ["approve", "client-approve", "release"].includes(s.kind));
    const held = keep.filter((s) => !allowed(s));
    if (held.length > 0) {
      blocked.push({ ...id, why: (f.hold === "no-plan"
        ? "no approved plan yet: it is waiting for "
        : "the service is paused: it is waiting for ") + waiting(held) });
    }
    keep = keep.filter(allowed);
  }
  return { steps: keep, blocked };
}
