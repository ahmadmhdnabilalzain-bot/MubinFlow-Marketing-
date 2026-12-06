import { MARKETING_RULES } from "@payroll/contract";
import type {
  MarketingAgentId,
  MarketingEnvelope,
  MarketingVerdict,
} from "@payroll/contract";
import {
  marketingApprovalRequired,
  marketingCatalogueEntry,
  marketingLifecycleRow,
  marketingRefuse,
} from "./common";
import type {
  MarketingCatalogueEntry,
  MarketingLifecycleRow,
  MarketingRefusal,
} from "./common";

/** Every reason a move is refused. */
export const MARKETING_STATUS_CODES = [
  "unknown-artifact",
  "unknown-move",
  "wrong-actor",
  "wrong-status",
  "no-signer",
  "not-reviewer",
  "already-reviewed",
  "reviews-missing",
  "no-approver",
  "not-major",
  "already-approved",
  "no-client-approval",
  "already-client-approved",
  "approval-missing",
  "client-approval-missing",
  "client-approval-not-given",
  "client-approval-unexpected",
  "standing-at-level-0",
  "already-superseded",
  "no-newer-version",
  "date-too-early",
  "date-in-future",
] as const;
/** A reason a move is refused. */
export type MarketingStatusCode = (typeof MARKETING_STATUS_CODES)[number];

/** The client's approval, as the envelope records it. */
export type MarketingClientApproval = NonNullable<
  MarketingEnvelope["clientApproval"]>;

/** The only moves a document can make: an agent cannot set a status. */
export type MarketingMove =
  | { kind: "submit"; by: MarketingAgentId }
  | { kind: "review"; by: MarketingAgentId; verdict: MarketingVerdict;
      date: string; note?: string }
  | { kind: "sign-off"; by: MarketingAgentId; date: string }
  | { kind: "return"; by: MarketingAgentId; date: string }
  | { kind: "approve"; by: MarketingAgentId; date: string }
  | { kind: "client-approve"; name: string; role: string; date: string;
      proof: string }
  | { kind: "release"; by: string; date: string; level: 0 | 1 | 2;
      standingRelease?: string; clientApproval?: MarketingClientApproval }
  | { kind: "supersede" };

/** What the move needs to know that the envelope does not say. */
export type MarketingMoveFacts = {
  today: string;
  major: boolean;
  requiredReviewers: MarketingAgentId[];
  newerSignedOff: boolean;
};

/** The new envelope, or the reason the move is refused. */
export type MarketingMoveResult =
  | { ok: true; envelope: MarketingEnvelope }
  | MarketingRefusal<MarketingStatusCode>;

type Env = MarketingEnvelope;
type Ctx = {
  env: Env;
  entry: MarketingCatalogueEntry;
  row: MarketingLifecycleRow;
  facts: MarketingMoveFacts;
};
type Out = MarketingMoveResult;
type Move<K extends MarketingMove["kind"]> = Extract<MarketingMove, {
  kind: K }>;

const no = (code: MarketingStatusCode, message: string): Out =>
  marketingRefuse(code, message);
const done = (env: Env, patch: Partial<Env>): Out =>
  ({ ok: true, envelope: { ...env, ...patch } });

function lastDate(env: Env): string {
  const dates = [env.date, ...env.reviews.map((r) => r.date)];
  for (const b of [env.signOff, env.approval, env.clientApproval]) {
    if (b) dates.push(b.date);
  }
  return dates.reduce((a, b) => (b > a ? b : a));
}

function badDate(c: Ctx, date: string): Out | null {
  if (date > c.facts.today) {
    return no("date-in-future", `${date} is after today.`);
  }
  if (date < lastDate(c.env)) {
    return no("date-too-early", `${date} is before an earlier step.`);
  }
  return null;
}

const wrongStatus = (c: Ctx, want: string): Out =>
  no("wrong-status", `A ${c.env.status} document cannot ${want}.`);

function submit(c: Ctx, m: Move<"submit">): Out {
  if (m.by !== c.entry.producer) {
    return no("wrong-actor", "Only the producer submits the document.");
  }
  if (c.entry.signOff === null) {
    return no("no-signer", "A document with no signer stays as it is.");
  }
  if (c.env.status !== "draft" && c.env.status !== "changes-requested") {
    return wrongStatus(c, "be submitted");
  }
  return done(c.env, { status: "in-review", reviews: [] });
}

function review(c: Ctx, m: Move<"review">): Out {
  const reviewers: readonly string[] = c.entry.reviewers;
  if (c.env.status !== "in-review") return wrongStatus(c, "be reviewed");
  if (!reviewers.includes(m.by)) {
    return no("not-reviewer", `${m.by} does not review this document.`);
  }
  if (c.env.reviews.some((r) => r.by === m.by)) {
    return no("already-reviewed", `${m.by} has already reviewed it.`);
  }
  const bad = badDate(c, m.date);
  if (bad) return bad;
  const { kind: _kind, ...rest } = m;
  return done(c.env, { reviews: [...c.env.reviews, rest] });
}

function decider(c: Ctx, by: MarketingAgentId): Out | null {
  if (c.env.status !== "in-review") return wrongStatus(c, "be decided");
  if (c.entry.signOff !== by) {
    return no("wrong-actor", "Only the signer decides on the document.");
  }
  return null;
}

function signOff(c: Ctx, m: Move<"sign-off">): Out {
  const bad = decider(c, m.by) ?? badDate(c, m.date);
  if (bad) return bad;
  const have = c.env.reviews.map((r) => r.by);
  if (!c.facts.requiredReviewers.every((r) => have.includes(r))) {
    return no("reviews-missing", "A required review is still missing.");
  }
  return done(c.env, {
    status: "signed-off",
    signOff: { by: m.by, date: m.date },
  });
}

function giveBack(c: Ctx, m: Move<"return">): Out {
  const bad = decider(c, m.by) ?? badDate(c, m.date);
  return bad ?? done(c.env, { status: "changes-requested" });
}

function approve(c: Ctx, m: Move<"approve">): Out {
  if (c.env.status !== "signed-off") return wrongStatus(c, "be approved");
  if (c.entry.approval === null) {
    return no("no-approver", "This document has no approver.");
  }
  if (c.entry.approval.by !== m.by) {
    return no("wrong-actor", "Only the named approver approves it.");
  }
  if (!c.facts.major) return no("not-major", "The document is not major.");
  if (c.env.approval) return no("already-approved", "Already approved.");
  const bad = badDate(c, m.date);
  return bad ?? done(c.env, { approval: { by: m.by, date: m.date } });
}

function clientApprove(c: Ctx, m: Move<"client-approve">): Out {
  if (c.env.status !== "signed-off") return wrongStatus(c, "be approved");
  if (c.row.clientApproval === "none") {
    return no("no-client-approval", "The client approves nothing here.");
  }
  if (marketingApprovalRequired(c.entry, c.facts.major) && !c.env.approval) {
    return no("approval-missing", "The approval comes first.");
  }
  if (c.env.clientApproval) {
    return no("already-client-approved", "The client already approved.");
  }
  const bad = badDate(c, m.date);
  const { kind: _kind, ...rest } = m;
  return bad ?? done(c.env, { clientApproval: rest });
}

function needsClient(c: Ctx, m: Move<"release">): boolean {
  const word = c.row.clientApproval;
  return word === "always"
    || (word === "unless-standing" && m.standingRelease === undefined);
}

/** A document with no signer carries its client approval in the release. */
function carried(c: Ctx, m: Move<"release">): Out | null {
  const own = c.entry.signOff === null && needsClient(c, m);
  if (!own) {
    return m.clientApproval === undefined ? null : no(
      "client-approval-unexpected", "This release takes no client approval.");
  }
  if (m.clientApproval === undefined) {
    return no("client-approval-not-given", "The release must carry the "
      + "client's name, role, date and proof.");
  }
  return badDate(c, m.clientApproval.date);
}

function releaseGate(c: Ctx, m: Move<"release">): Out | null {
  const fromDraft = c.env.status === "draft" && c.entry.signOff === null;
  if (c.env.status !== "signed-off" && !fromDraft) {
    return wrongStatus(c, "be released");
  }
  if (m.level === 0 && m.standingRelease !== undefined) {
    return no("standing-at-level-0", "Level 0 has no standing release.");
  }
  if (marketingApprovalRequired(c.entry, c.facts.major) && !c.env.approval) {
    return no("approval-missing", "The approval is not there.");
  }
  const bad = carried(c, m);
  if (bad) return bad;
  if (m.clientApproval === undefined && needsClient(c, m)
    && !c.env.clientApproval) {
    return no("client-approval-missing", "The client has not approved.");
  }
  return badDate(c, m.date);
}

function release(c: Ctx, m: Move<"release">): Out {
  const bad = releaseGate(c, m);
  if (bad) return bad;
  const { kind: _kind, standingRelease, clientApproval, ...rest } = m;
  const r = standingRelease === undefined ? rest : { ...rest, standingRelease };
  const patch: Partial<Env> = { status: "released", release: r };
  if (clientApproval !== undefined) patch.clientApproval = clientApproval;
  return done(c.env, patch);
}

function supersede(c: Ctx): Out {
  if (c.env.status === "superseded") {
    return no("already-superseded", "It is already superseded.");
  }
  if (!c.facts.newerSignedOff) {
    return no("no-newer-version", "No newer version is signed off.");
  }
  return done(c.env, { status: "superseded" });
}

/** Applies one move to a document, or says why it is refused. */
export function marketingApplyMove(
  envelope: MarketingEnvelope,
  move: MarketingMove,
  facts: MarketingMoveFacts,
): MarketingMoveResult {
  const entry = marketingCatalogueEntry(envelope.artifact);
  const row = marketingLifecycleRow(envelope.artifact);
  if (!entry || !row) {
    return no("unknown-artifact", "The artifact is not catalogued.");
  }
  const c: Ctx = { env: envelope, entry, row, facts };
  switch (move.kind) {
    case "submit": return submit(c, move);
    case "review": return review(c, move);
    case "sign-off": return signOff(c, move);
    case "return": return giveBack(c, move);
    case "approve": return approve(c, move);
    case "client-approve": return clientApprove(c, move);
    case "release": return release(c, move);
    case "supersede": return supersede(c);
    default: return no("unknown-move", "No such move exists.");
  }
}

/** What makes a strategy major (all five of the rule's reasons). */
export type MarketingMajorFacts = {
  firstStrategy: boolean;
  changesPositioning: boolean;
  budgetChange: number;
  regulatedSector: boolean;
  largestAccount: boolean;
};

/** The share of budget change at which a strategy is major. */
export const MARKETING_BUDGET_SHARE = 0.25;

/** The number of reasons the data lists: a test checks it. */
export const MARKETING_MAJOR_REASONS = MARKETING_RULES.majorStrategy.any.length;

/** True when any of the five reasons for a major strategy holds. */
export function marketingIsMajor(f: MarketingMajorFacts): boolean {
  return f.firstStrategy
    || f.changesPositioning
    || Math.abs(f.budgetChange) >= MARKETING_BUDGET_SHARE
    || f.regulatedSector
    || f.largestAccount;
}
