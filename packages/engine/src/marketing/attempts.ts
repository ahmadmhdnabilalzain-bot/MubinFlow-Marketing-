import type {
  MarketingAttemptDecision,
  MarketingCostEntry,
  MarketingOperatorRelease,
  MarketingOperatorSettings,
  MarketingUsdMicros,
} from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import {
  marketingFilsToMoney,
  marketingMoneyToFils,
  marketingSignedMoney,
} from "./plan-size";

/** Why a further attempt, or a settlement, was refused. */
export const MARKETING_ATTEMPT_CODES = [
  "batch", "undeclared-step", "third-attempt", "past-ceiling",
  "unpaid-calls", "bad-input", "foreign-entry", "bad-price",
] as const;
export type MarketingAttemptCode = (typeof MARKETING_ATTEMPT_CODES)[number];
type Refused = MarketingRefusal<MarketingAttemptCode>;

/** How a call on a step ended: only a charged call is an attempt. */
export type MarketingAttemptOutcome =
  "charged" | "refused" | "failed-uncharged";

/** One call already made on a step; `via` names what allowed it. */
export type MarketingAttemptMade = {
  step: string;
  outcome: MarketingAttemptOutcome;
  via?: readonly string[];
};

/** What the engine needs to judge one more paid call on a step. */
export type MarketingAttemptRequest = {
  piece: string;
  step: string;
  declaredSteps: readonly { id: string }[];
  attempts: readonly MarketingAttemptMade[];
  pieceEstimate: MarketingUsdMicros;
  costSoFar: MarketingUsdMicros;
  callEstimate: MarketingUsdMicros;
  batchSize?: number;
  settings: Pick<MarketingOperatorSettings,
    "attemptsPerStep" | "pieceCeilingFactor">;
  release?: MarketingOperatorRelease;
  decisions?: readonly MarketingAttemptDecision[];
};

type Reason = "undeclared-step" | "third-attempt" | "past-ceiling"
  | "unpaid-calls";
const MESSAGES: Record<Reason, string> = {
  "undeclared-step": "The step was not declared before the first call.",
  "third-attempt": "The step has used all its paid attempts.",
  "past-ceiling": "The cost would pass the piece's ceiling.",
  "unpaid-calls": "The step has had too many refused or failed calls.",
};

const whole = (n: number, min: number) =>
  Number.isSafeInteger(n) && n >= min;

function reasons(r: MarketingAttemptRequest, mine: MarketingAttemptMade[]) {
  const { attemptsPerStep: limit, pieceCeilingFactor: f } = r.settings;
  const paid = mine.filter((a) => a.outcome === "charged").length;
  const unpaid = mine.length - paid;
  const out: Reason[] = [];
  if (!r.declaredSteps.some((s) => s.id === r.step)) {
    out.push("undeclared-step");
  }
  if (paid >= limit) out.push("third-attempt");
  if (unpaid >= limit) out.push("unpaid-calls");
  if (r.costSoFar + r.callEstimate > f * r.pieceEstimate) {
    out.push("past-ceiling");
  }
  return { out, paid };
}

const used = (mine: MarketingAttemptMade[]) =>
  new Set(mine.flatMap((a) => a.via ?? []));

function releaseOk(r: MarketingAttemptRequest, spent: Set<string>) {
  const x = r.release;
  return !!x && x.signedBy.role === "operator" && x.piece === r.piece
    && x.step === r.step && !spent.has(x.release);
}

/** The ids of unspent allow-one decisions covering this reason. */
function decisionFor(
  r: MarketingAttemptRequest, reason: Reason, spent: Set<string>,
): string | undefined {
  return (r.decisions ?? []).find((d) => d.choice === "allow-one"
    && d.by.role === "operator" && d.piece === r.piece
    && d.step === r.step && d.refused === reason && !spent.has(d.id))?.id;
}

function authorise(r: MarketingAttemptRequest, found: Reason[],
  spent: Set<string>): { via: string[] } | Reason {
  if (releaseOk(r, spent)) return { via: [r.release!.release] };
  const via: string[] = [];
  for (const reason of found) {
    const id = reason === "unpaid-calls"
      ? undefined : decisionFor(r, reason, spent);
    if (!id) return reason;
    via.push(id);
  }
  return { via };
}

/** Whether one more paid call on a step is allowed, and by what. */
export function marketingMayAttempt(r: MarketingAttemptRequest):
  | { ok: true; attemptNumber: number; via: string[] } | Refused {
  const { attemptsPerStep: limit, pieceCeilingFactor: f } = r.settings;
  const nums = [r.pieceEstimate, r.costSoFar, r.callEstimate];
  if (!whole(limit, 1) || !whole(f, 1) || !nums.every((n) => whole(n, 0))) {
    return marketingRefuse("bad-input",
      "The settings and amounts must be whole numbers, not below zero.");
  }
  if (!whole(r.batchSize ?? 1, 1) || (r.batchSize ?? 1) > 1) {
    return marketingRefuse("batch",
      "A call makes one thing at a time; a batch is refused.");
  }
  const mine = r.attempts.filter((a) => a.step === r.step);
  const { out, paid } = reasons(r, mine);
  if (out.length === 0) {
    return { ok: true, attemptNumber: paid + 1, via: [] };
  }
  const got = authorise(r, out, used(mine));
  if (typeof got === "string") {
    return marketingRefuse(got, MESSAGES[got]);
  }
  return { ok: true, attemptNumber: paid + 1, via: got.via };
}

/** What a piece cost in the end, and how it stands against its price. */
export function marketingSettle(input: {
  piece: string;
  price: string;
  estimate: MarketingUsdMicros;
  entries: readonly MarketingCostEntry[];
}): { ok: true; actualCost: number; actualFils: number;
  actual: string; marginFils: number; margin: string;
  passedEstimate: boolean } | Refused {
  const price = marketingMoneyToFils(input.price);
  if (price === null) {
    return marketingRefuse("bad-price", "The price is not an amount.");
  }
  if (input.entries.some((e) => e.piece !== input.piece)) {
    return marketingRefuse("foreign-entry",
      "A cost entry belongs to another piece.");
  }
  const bad = input.entries.some((e) =>
    marketingMoneyToFils(e.costAed) === null || !whole(e.cost, 0));
  if (bad) {
    return marketingRefuse("bad-input", "A cost entry is not valid.");
  }
  const actualCost = input.entries.reduce((a, e) => a + e.cost, 0);
  const actualFils = input.entries.reduce(
    (a, e) => a + marketingMoneyToFils(e.costAed)!, 0);
  const marginFils = price - actualFils;
  return { ok: true, actualCost, actualFils,
    actual: marketingFilsToMoney(actualFils), marginFils,
    margin: marketingSignedMoney(marginFils),
    passedEstimate: actualCost > input.estimate };
}
