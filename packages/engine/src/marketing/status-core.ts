import type { MarketingEnvelope } from "@payroll/contract";
import { marketingRefuse } from "./common";
import type {
  MarketingCatalogueEntry,
  MarketingLifecycleRow,
  MarketingRefusal,
} from "./common";
import type { MarketingMoveFacts } from "./status-moves";

/** Every reason a move is refused. */
export const MARKETING_STATUS_CODES = [
  "unknown-artifact",
  "unknown-move",
  "invalid-move",
  "wrong-actor",
  "wrong-status",
  "no-signer",
  "arabic-editor-is-author",
  "not-reviewer",
  "already-reviewed",
  "reviews-missing",
  "reviews-ask-change",
  "points-unclosed",
  "points-unrecorded",
  "point-unknown",
  "point-duplicate",
  "ground-refused",
  "verdict-mismatch",
  "rubric-scores",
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
  "standing-release-invalid",
  "not-a-person",
  "not-releasable",
  "released-by-show",
  "released-by-unknown",
  "not-shown",
  "no-showing-class",
  "already-superseded",
  "no-newer-version",
  "date-too-early",
  "date-in-future",
] as const;
/** A reason a move is refused. */
export type MarketingStatusCode = (typeof MARKETING_STATUS_CODES)[number];

/** The new envelope, or the reason the move is refused. */
export type MarketingMoveResult =
  | { ok: true; envelope: MarketingEnvelope }
  | MarketingRefusal<MarketingStatusCode>;

/** What a handler knows: the document, the rows and the facts. */
export type MarketingMoveContext = {
  env: MarketingEnvelope;
  entry: MarketingCatalogueEntry;
  row: MarketingLifecycleRow;
  facts: MarketingMoveFacts;
  required: readonly string[];
};

export type Out = MarketingMoveResult;

export const no = (code: MarketingStatusCode, message: string): Out =>
  marketingRefuse(code, message);

export const done = (
  env: MarketingEnvelope,
  patch: Partial<MarketingEnvelope>,
): Out => {
  try {
    return { ok: true, envelope: { ...env, ...patch } };
  } catch {
    return no("invalid-move", "The envelope is not readable.");
  }
};

/** The latest date among the envelope's own date and its steps. */
export function marketingLastDate(env: MarketingEnvelope): string {
  try {
    return lastDate(env);
  } catch {
    return "9999-12-31";
  }
}

function lastDate(env: MarketingEnvelope): string {
  const dates = [env.date, ...env.reviews.map((r) => r.date)];
  for (const b of [env.signOff, env.approval, env.clientApproval]) {
    if (b) dates.push(b.date);
  }
  return dates.reduce((a, b) => (b > a ? b : a));
}

/** Refuses a date after today or before any earlier step. */
export function badDate(c: MarketingMoveContext, date: string): Out | null {
  try {
    return dateProblem(c, date);
  } catch {
    return no("invalid-move", "The date cannot be checked.");
  }
}

function dateProblem(c: MarketingMoveContext, date: string): Out | null {
  if (date > c.facts.today) {
    return no("date-in-future", `${date} is after today.`);
  }
  if (date < marketingLastDate(c.env)) {
    return no("date-too-early", `${date} is before an earlier step.`);
  }
  return null;
}

export const wrongStatus = (c: MarketingMoveContext, want: string): Out => {
  try {
    return no("wrong-status",
      `A ${String(c.env.status)} document cannot ${String(want)}.`);
  } catch {
    return no("wrong-status", "The document is not in the right status.");
  }
};
