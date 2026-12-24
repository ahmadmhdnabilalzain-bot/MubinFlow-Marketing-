// The rules of the social order that are decisions, not steps: when a
// reminder is due, when silence approves, what the free round allows.
// Each is the engine's own function (LEDGER 4ry); nothing here is a
// second reading of the rule.
import {
  classifyByRules, decideRevision, marketingSilenceVerdict,
  SOCIAL_REVISION_ROUNDS,
  MARKETING_REMINDER_HOURS, roundsOf, type MarketingSilenceWindow,
  type RevisionDecision,
} from "@payroll/engine/marketing";
import type { PieceState } from "./social-order-types";

export const hoursSince = (from: string, now: string): number =>
  (Date.parse(now) - Date.parse(from)) / 3_600_000;

/** Whether the one reminder is due, and not yet sent. */
export const reminderDue = (p: PieceState, now: string): boolean =>
  p.status === "waiting" && !p.reminded && p.shownAt !== undefined
  && hoursSince(p.shownAt, now) >= MARKETING_REMINDER_HOURS;

/** Whether silence approves the piece now (the engine decides). */
export function silenceApproves(p: PieceState, regulated: boolean,
  now: string, window: MarketingSilenceWindow) {
  if (p.status !== "waiting" || p.shownAt === undefined) return null;
  const v = marketingSilenceVerdict({ artifact: p.kind === "reel"
    ? "rough-cut" : "design-deliverable", step: "client-approve",
  shownAt: p.shownAt, now, regulated, stage: p.stage, window });
  return v.approved ? v : null;
}

/** May the piece have a revision round? One for each piece (5ba), of
 * either kind (a doubtful request is a small change: the client is
 * never asked to sort their own words). */
export function freeChange(all: readonly PieceState[], p: PieceState,
  request: string): RevisionDecision {
  const kind = classifyByRules(request) === "full" ? "full" : "minor";
  return decideRevision({ pieces: all.length, used: all.flatMap((x) =>
    Array.from({ length: roundsOf(x.revised) }, () => ({ piece: x.id,
      kind: "minor" as const }))) }, p.id, kind,
  SOCIAL_REVISION_ROUNDS);
}
