import { marketingApprovalRequired } from "../../src/marketing/common";
import type { MarketingCatalogueEntry, MarketingLifecycleRow }
  from "../../src/marketing/common";
import { marketingApplyMove } from "../../src/marketing/status";
import type { MarketingMove, MarketingMoveFacts }
  from "../../src/marketing/status";
import type { MarketingStep } from "../../src/marketing/lifecycle";
import type { MarketingAgentId } from "@payroll/contract";
import { WalkRefusal } from "./walkthrough-kit";
import type { Doc } from "./walkthrough-kit";
import { marks } from "./marks";

export const PERSON = "Walk Person";

/** The client's approval, as a move or a release carries it. */
export const clientWords = (date: string) => ({
  name: "walk-client", role: "Owner", date,
  proof: "Tier chosen: standard. Signed note on file",
});

/** Whether the release itself carries the client's approval. */
export const carries = (e: MarketingCatalogueEntry, r: MarketingLifecycleRow) =>
  e.signOff === null && r.clientApproval !== "none";

export function releaseMove(
  e: MarketingCatalogueEntry,
  r: MarketingLifecycleRow,
  date: string,
  level: 0 | 1 | 2,
): MarketingMove {
  // 4qp: a row an agent seat releases is released by that seat
  const by = r.releasedBy === "agent" && r.releaseSeat !== undefined
    ? r.releaseSeat : PERSON;
  const base = { kind: "release" as const, by, date, level };
  return carries(e, r) ? { ...base, clientApproval: clientWords(date) } : base;
}

/** The move a next step proposes, dated `date`. */
export function moveOfStep(
  s: MarketingStep,
  e: MarketingCatalogueEntry,
  r: MarketingLifecycleRow,
  date: string,
  level: 0 | 1 | 2,
): MarketingMove | null {
  const by = s.by as MarketingAgentId;
  switch (s.kind) {
    case "submit": return { kind: "submit", by };
    case "review": return { kind: "review", by, verdict: "agree", date,
      scores: marks(s.artifact),
      note: "Department position: agreed." };
    case "sign-off": return { kind: "sign-off", by, date,
      scores: marks(s.artifact) };
    case "approve": return { kind: "approve", by, date };
    case "return": return { kind: "return", by, date };
    case "client-approve": return { kind: "client-approve",
      ...clientWords(date) };
    case "show": return { kind: "show", by, date, level };
    case "release": return releaseMove(e, r, date, level);
    case "supersede": return { kind: "supersede" };
    case "start": return null;
  }
}

export function factsOf(
  e: MarketingCatalogueEntry,
  date: string,
  major: boolean,
): MarketingMoveFacts {
  return { today: date, major, requiredReviewers: [...e.reviewers],
    newerSignedOff: true };
}

/** Applies a move; a refusal stops the walk with its code. */
export function applyOrStop(
  doc: Doc,
  move: MarketingMove,
  facts: MarketingMoveFacts,
): Doc {
  const r = marketingApplyMove(doc.envelope, move, facts);
  if (!r.ok) {
    throw new WalkRefusal(doc.envelope.artifact, move.kind, r.code,
      r.message);
  }
  return { ...doc, envelope: r.envelope };
}

export const needsApproval = (e: MarketingCatalogueEntry, major: boolean) =>
  marketingApprovalRequired(e, major);
