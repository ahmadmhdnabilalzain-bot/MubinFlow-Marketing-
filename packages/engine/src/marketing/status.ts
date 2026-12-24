import {
  marketingDraftJudge, marketingScoredPass,
} from "./draft-judge";
import { marketingPassRefusal } from "@payroll/contract";
import {
  MARKETING_ARABIC_REVIEWER,
  MarketingAgentId,
  marketingSeatsAbove,
} from "@payroll/contract";
import type { MarketingEnvelope } from "@payroll/contract";
import { marketingCatalogueEntry, marketingLifecycleRow } from "./common";
import { badDate, done, no, wrongStatus } from "./status-core";
import type { MarketingMoveContext as Ctx, Out, MarketingMoveResult }
  from "./status-core";
import {
  marketingKnownMove,
  marketingMoveProblem,
} from "./status-moves";
import type { MarketingMove, MarketingMoveFacts } from "./status-moves";
import {
  marketingReturnPoints,
  marketingReviewPoints,
  marketingSignPoints,
  marketingSignerOnly,
} from "./points";
import {
  marketingClientApprove,
  marketingClientReturn, marketingSourceCorrected,
  marketingRelease,
  marketingShow,
} from "./status-release";

export * from "./status-core";
export { marketingSeatsAbove };
export * from "./status-moves";
export * from "./major";

type Move<K extends MarketingMove["kind"]> = Extract<MarketingMove, {
  kind: K }>;

/** Refuses the Arabic editor as reviewer of a document it wrote: its
 * authorship is the expert's reading, so no separate review is asked
 * of it (see `apply`) and none is taken. */
function editorWrote(c: Ctx): Out | null {
  return c.facts.carriesArabic === true
    && c.env.author === MARKETING_ARABIC_REVIEWER
    ? no("arabic-editor-is-author", "The Arabic editor wrote this "
      + "document, so cannot be the one to review its Arabic.") : null;
}

function submit(c: Ctx, m: Move<"submit">): Out {
  if (m.by !== c.entry.producer) {
    return no("wrong-actor", "Only the producer submits the document.");
  }
  if (c.entry.signOff === null) {
    // Only the revision of one a reviewer sent back: a new draft.
    const back = c.env.status === "changes-requested"
      && marketingDraftJudge(c.env.artifact, c.env.author) !== null;
    return back ? done(c.env, { status: "draft", reviews: [] })
      : no("no-signer", "A document with no signer stays as it is.");
  }
  if (c.env.status !== "draft" && c.env.status !== "changes-requested") {
    return wrongStatus(c, "be submitted");
  }
  return done(c.env, { status: "in-review", reviews: [] });
}

function review(c: Ctx, m: Move<"review">): Out {
  const reviewers: readonly string[] = c.entry.reviewers;
  const judge = marketingDraftJudge(c.env.artifact, c.env.author);
  if (c.env.status !== "in-review"
    && !(c.env.status === "draft" && judge !== null)) {
    return wrongStatus(c, "be reviewed");
  }
  const mine = editorWrote(c);
  if (mine) return mine;
  if (!reviewers.includes(m.by) && m.by !== judge) {
    return no("not-reviewer", `${m.by} does not review this document.`);
  }
  if (c.env.reviews.some((r) => r.by === m.by)) {
    return no("already-reviewed", `${m.by} has already reviewed it.`);
  }
  const bad = badDate(c, m.date) ?? marketingReviewPoints(c, m);
  if (!("ok" in bad) || !bad.ok || c.env.status !== "draft") return bad;
  // A signer-less draft has no signer to return it: the review does.
  const last = bad.envelope.reviews.at(-1)!;
  return last.verdict === "agree" ? bad
    : { ok: true, envelope: { ...bad.envelope,
      status: "changes-requested" } };
}

/** The signer decides; after two returns a seat above the signer in the
 * org chart may decide instead. Never a person (LEDGER 4rd, 4qp). */
function decider(c: Ctx, by: MarketingAgentId): Out | null {
  if (c.env.status !== "in-review") return wrongStatus(c, "be decided");
  if (c.entry.signOff === by) return null;
  const senior = marketingSignerOnly(c.env)
    && marketingSeatsAbove(c.entry.signOff).includes(by);
  return senior ? null : no("wrong-actor",
    "Only the signer decides on the document, or after two returns the "
    + "seat above the signer.");
}

/** What the reviewers owe a sign-off: every required review, each one
 * agreeing. After two returns the reviewers are not asked again: only
 * the Arabic editor's review stands, where the host needs it. */
function reviewsProblem(c: Ctx): Out | null {
  const have = c.env.reviews.map((r) => r.by);
  const need = marketingSignerOnly(c.env)
    ? c.required.filter((r) => r === MARKETING_ARABIC_REVIEWER)
    : c.required;
  if (!need.every((r) => have.includes(r as MarketingAgentId))) {
    return no("reviews-missing", "A required review is still missing.");
  }
  const asked = marketingSignerOnly(c.env) ? undefined
    : c.env.reviews.find((r) => r.verdict !== "agree");
  return asked ? no("reviews-ask-change", `${asked.by} asks for a change `
    + "on this version, so it cannot be signed off.") : null;
}

/** Nothing passes unscored: with no scored review of this version, and
 * after two returns, the signing seat's pass carries the scores. */
function unscored(c: Ctx, m: Move<"sign-off">): Out | null {
  if (!marketingSignerOnly(c.env) && marketingScoredPass(c.env)) return null;
  const why = marketingPassRefusal(c.env.artifact, m.scores);
  return why ? no("rubric-scores", why) : null;
}

function signOff(c: Ctx, m: Move<"sign-off">): Out {
  const bad = decider(c, m.by) ?? badDate(c, m.date) ?? reviewsProblem(c)
    ?? unscored(c, m);
  if (bad) return bad;
  const kept = marketingSignPoints(c.env, m.by, m.recorded ?? []);
  if ("missing" in kept) {
    return no("points-unrecorded", "Record each open point as an open "
      + `item with an owner and a date: ${kept.missing.join(", ")}.`);
  }
  return done(c.env, {
    status: "signed-off",
    signOff: { by: m.by, date: m.date,
      ...(m.scores === undefined ? {} : { scores: m.scores }) },
    ...(c.env.ledger === undefined ? {} : { ledger: kept.ledger }),
  });
}

/** The approver of a major, signed-off document sends it back. */
function approverReturn(c: Ctx, m: Move<"return">): Out {
  if (c.entry.approval === null) return wrongStatus(c, "be returned");
  if (c.entry.approval.by !== m.by) {
    return no("wrong-actor", "Only the named approver returns it now.");
  }
  if (!c.facts.major) return no("not-major", "The document is not major.");
  if (c.env.approval) return no("already-approved", "Already approved.");
  const bad = badDate(c, m.date);
  if (bad) return bad;
  const { signOff: _s, clientApproval: _c, ...rest } = c.env;
  return { ok: true, envelope: { ...rest, status: "changes-requested" } };
}

function giveBack(c: Ctx, m: Move<"return">): Out {
  if (c.env.status === "signed-off") return approverReturn(c, m);
  const bad = decider(c, m.by) ?? badDate(c, m.date);
  return bad ?? done(c.env, { status: "changes-requested",
    ...marketingReturnPoints(c.env, m.by, m.items ?? []) });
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

function supersede(c: Ctx): Out {
  if (c.env.status === "superseded") {
    return no("already-superseded", "It is already superseded.");
  }
  if (!c.facts.newerSignedOff) {
    return no("no-newer-version", "No newer version is signed off.");
  }
  return done(c.env, { status: "superseded" });
}

function dispatch(c: Ctx, move: MarketingMove): Out {
  switch (move.kind) {
    case "submit": return submit(c, move);
    case "review": return review(c, move);
    case "sign-off": return signOff(c, move);
    case "return": return giveBack(c, move);
    case "approve": return approve(c, move);
    case "client-approve": return marketingClientApprove(c, move);
    case "client-return": return marketingClientReturn(c, move);
    case "source-corrected": return marketingSourceCorrected(c, move);
    case "release": return marketingRelease(c, move);
    case "show": return marketingShow(c, move);
    case "supersede": return supersede(c);
  }
}

function invalidFacts(f: MarketingMoveFacts, reviewers: readonly string[]) {
  const asked = f.requiredReviewers ?? [];
  const wrong = !Array.isArray(asked)
    || asked.some((r) => !reviewers.includes(r));
  const flag = f.carriesArabic !== undefined
    && typeof f.carriesArabic !== "boolean";
  return wrong || flag || typeof f.today !== "string"
    || !/^\d{4}-\d{2}-\d{2}$/.test(f.today);
}

/**
 * Applies one move to a document, or says why it is refused. The host
 * decides once whether the strategy is major, stores that with the
 * document and passes the same `major` for every move of it.
 */
export function marketingApplyMove(
  envelope: MarketingEnvelope,
  move: MarketingMove,
  facts: MarketingMoveFacts,
): MarketingMoveResult {
  try {
    return apply(envelope, move, facts);
  } catch {
    return no("invalid-move", "The move cannot be read.");
  }
}

function apply(
  envelope: MarketingEnvelope,
  move: MarketingMove,
  facts: MarketingMoveFacts,
): MarketingMoveResult {
  const entry = marketingCatalogueEntry(envelope.artifact);
  const row = marketingLifecycleRow(envelope.artifact);
  if (!entry || !row) {
    return no("unknown-artifact", "The artifact is not catalogued.");
  }
  if (!marketingKnownMove(move)) {
    return no("unknown-move", "No such move exists.");
  }
  const problem = marketingMoveProblem(move);
  if (problem !== null || invalidFacts(facts, entry.reviewers)) {
    return no("invalid-move", problem ?? "The facts are not valid.");
  }
  const own = facts.requiredReviewers ?? entry.reviewers;
  // A document the editor wrote needs no review of its Arabic by it.
  // Nor is it asked unless the document carries Arabic.
  const by = entry.producer === MARKETING_ARABIC_REVIEWER
    || facts.carriesArabic !== true
    ? own.filter((r) => r !== MARKETING_ARABIC_REVIEWER) : own;
  // The editor reviews what its row lists, when that carries Arabic
  // (the host asks with `requiredReviewers`); Arabic in any other
  // document, such as a working paper, asks nothing of it.
  return dispatch({ env: envelope, entry, row, facts, required: by },
    move);
}

/** False when the envelope holds an approval but `major` is false. */
export function marketingFactsAgree(
  envelope: MarketingEnvelope,
  facts: Pick<MarketingMoveFacts, "major">,
): boolean {
  try {
    return !(envelope.approval && !facts.major);
  } catch {
    return false;
  }
}
