import { MARKETING_MOST_MAKES, marketingJobCharged }
  from "@payroll/contract";
import type {
  MarketingJobVia as JobViaSchema,
  MarketingMediaJobState as JobStateSchema,
  MarketingRefusal as BeyondSchema,
} from "@payroll/contract";
import type { z } from "zod";
import type {
  MarketingAttemptDecision,
  MarketingCostEntry,
  MarketingOperatorRelease,
  MarketingOperatorSettings,
  MarketingPieceSettlement,
  MarketingUsdMicros,
} from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import {
  MARKETING_MAX_FILS,
  marketingFilsToMoney,
  marketingMoneyToFils,
  marketingSignedMoney,
} from "./plan-size";

/** Why a further attempt, or a settlement, was refused. */
export const MARKETING_ATTEMPT_CODES = [
  "batch", "undeclared-step", "third-attempt", "past-ceiling",
  "unpaid-calls", "bad-input", "foreign-entry", "bad-price", "too-large",
  "job-in-flight",
] as const;
export type MarketingAttemptCode = (typeof MARKETING_ATTEMPT_CODES)[number];
type Refused = MarketingRefusal<MarketingAttemptCode>;

type MarketingJobVia = z.infer<typeof JobViaSchema>;
type MarketingMediaJobState = z.infer<typeof JobStateSchema>;
type MarketingBeyondRule = z.infer<typeof BeyondSchema>;
const STATES: readonly string[] = [
  "queued", "running", "succeeded", "accepted", "rejected",
  "failed-charged", "failed", "refused", "cancelled",
];
const IN_FLIGHT: readonly string[] = ["queued", "running"];

/** One media job of a piece, as the ledger holds it: its step id, its
 * state, its actual cost when charged, and the `via` it carried. */
export type MarketingAttemptMade = {
  piece: string;
  step: string;
  state: MarketingMediaJobState;
  cost?: MarketingUsdMicros;
  via?: MarketingJobVia;
};

/**
 * What the engine needs to judge one more paid call on a step. The host
 * must guarantee two things: `history` is the COMPLETE ledger of jobs
 * for this piece (a job left out is spend the engine cannot see), and
 * `via` is written on every job that used a release or a decision (a
 * missing `via` lets the same authority be used again). A job that is
 * still queued or running is refused as `job-in-flight`.
 */
export type MarketingAttemptRequest = {
  piece: string;
  step: string;
  declaredSteps: readonly { id: string }[];
  history: readonly MarketingAttemptMade[];
  pieceEstimate: MarketingUsdMicros;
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

const whole = (n: unknown, min: number): n is number =>
  typeof n === "number" && Number.isSafeInteger(n) && n >= min;
const bad = (m: string): Refused => marketingRefuse("bad-input", m);

/** The cost so far, or a refusal for an entry that cannot be trusted. */
function ledger(r: MarketingAttemptRequest):
  { cost: number } | Refused {
  let cost = 0;
  for (const h of r.history) {
    if (h.piece !== r.piece) {
      return marketingRefuse("foreign-entry",
        "A history entry belongs to another piece.");
    }
    if (!STATES.includes(h.state)) {
      return bad("A history entry has a state that is not known.");
    }
    if (IN_FLIGHT.includes(h.state)) {
      return marketingRefuse("job-in-flight",
        "A job of the piece is still queued or running.");
    }
    const charged = marketingJobCharged(h.state);
    if (charged ? !whole(h.cost, 0) : h.cost !== undefined) {
      return bad("Only a charged entry states a cost, a whole number.");
    }
    cost += h.cost ?? 0;
    if (!Number.isSafeInteger(cost)) return tooLarge();
  }
  return { cost };
}

const tooLarge = (): Refused => marketingRefuse("too-large",
  "An amount is too large to add up safely.");

function reasons(r: MarketingAttemptRequest, mine: MarketingAttemptMade[],
  cost: number) {
  const { attemptsPerStep: limit, pieceCeilingFactor: f } = r.settings;
  const paid = mine.filter((a) => marketingJobCharged(a.state)).length;
  const unpaid = mine.length - paid;
  const out: Reason[] = [];
  if (!r.declaredSteps.some((s) => s.id === r.step)) {
    out.push("undeclared-step");
  }
  if (paid >= limit) out.push("third-attempt");
  if (unpaid >= limit) out.push("unpaid-calls");
  if (cost + r.callEstimate > f * r.pieceEstimate) {
    out.push("past-ceiling");
  }
  return { out, paid };
}

const used = (mine: readonly MarketingAttemptMade[]) => new Set(
  mine.flatMap((a) => [a.via?.release?.release, a.via?.decision])
    .filter((x): x is string => x !== undefined));

function releaseOk(r: MarketingAttemptRequest, spent: Set<string>) {
  const x = r.release;
  return !!x && x.signedBy.role === "operator" && x.piece === r.piece
    && x.step === r.step && !spent.has(x.release);
}

/** The id of an unspent allow-one decision covering this reason. */
function decisionFor(
  r: MarketingAttemptRequest, reason: Reason, spent: Set<string>,
): string | undefined {
  return (r.decisions ?? []).find((d) => d.choice === "allow-one"
    && d.by.role === "operator" && d.piece === r.piece
    && d.step === r.step && d.refused === reason && !spent.has(d.id))?.id;
}

/** A release covers every reason; a decision covers one reason only,
 * because a job carries at most one decision. */
function authorise(r: MarketingAttemptRequest, found: Reason[],
  spent: Set<string>): { via: MarketingJobVia } | Reason {
  if (releaseOk(r, spent)) return { via: { release: r.release! } };
  const [first] = found;
  if (found.length !== 1 || first === "unpaid-calls") return found[0]!;
  const id = decisionFor(r, first!, spent);
  return id ? { via: { decision: id } } : first!;
}

function checkRequest(r: MarketingAttemptRequest): Refused | null {
  const { attemptsPerStep: limit, pieceCeilingFactor: f } = r.settings;
  if (!whole(limit, 1) || !whole(f, 1)
    || !whole(r.pieceEstimate, 0) || !whole(r.callEstimate, 0)) {
    return bad("The settings and amounts must be whole numbers, and the " +
      "limits at least one.");
  }
  if (!Number.isSafeInteger(f * r.pieceEstimate)) return tooLarge();
  if (!whole(r.batchSize ?? 1, 1) || (r.batchSize ?? 1) > 1) {
    return marketingRefuse("batch",
      "A call makes one thing at a time; a batch is refused.");
  }
  return null;
}

/** Whether one more paid call on a step is allowed, and by what. */
export function marketingMayAttempt(r: MarketingAttemptRequest):
  | { ok: true; attemptNumber: number; via?: MarketingJobVia;
    beyondRules: MarketingBeyondRule[] } | Refused {
  const wrong = checkRequest(r);
  if (wrong) return wrong;
  const led = ledger(r);
  if ("ok" in led) return led;
  if (!Number.isSafeInteger(led.cost + r.callEstimate)) return tooLarge();
  const mine = r.history.filter((a) => a.step === r.step);
  const { out, paid } = reasons(r, mine, led.cost);
  // a third paid make of a take is refused outright: no release, no
  // decision and no setting allows it (4k). A free render costs nothing,
  // so for that alone the operator's release still counts
  const free = r.callEstimate === 0 && releaseOk(r, used(r.history));
  if (paid >= MARKETING_MOST_MAKES && !free) {
    return marketingRefuse("third-attempt", MESSAGES["third-attempt"]);
  }
  if (out.length === 0) {
    return { ok: true, attemptNumber: paid + 1, beyondRules: [] };
  }
  const got = authorise(r, out, used(r.history));
  if (typeof got === "string") {
    return marketingRefuse(got, MESSAGES[got]);
  }
  const beyondRules = out.filter(
    (x): x is MarketingBeyondRule => x !== "unpaid-calls");
  return { ok: true, attemptNumber: paid + 1, via: got.via, beyondRules };
}

function sums(input: { entries: readonly MarketingCostEntry[] }) {
  let cost = 0;
  let fils = 0;
  for (const e of input.entries) {
    const f = marketingMoneyToFils(e.costAed);
    if (f === null || !whole(e.cost, 0)) return "bad";
    cost += e.cost;
    fils += f;
    if (!Number.isSafeInteger(cost) || fils > MARKETING_MAX_FILS) {
      return "large";
    }
  }
  return { cost, fils };
}

/** What a piece cost in the end, and how it stands against its price. */
export function marketingSettle(input: {
  piece: string;
  price: string;
  estimate: MarketingUsdMicros;
  entries: readonly MarketingCostEntry[];
}): { ok: true; settlement: Pick<MarketingPieceSettlement,
  "piece" | "actualCost" | "price" | "margin">; actualMicros: number;
  actualFils: number; marginFils: number;
  passedEstimate: boolean } | Refused {
  const price = marketingMoneyToFils(input.price);
  if (price === null) {
    return marketingRefuse("bad-price", "The price is not an amount.");
  }
  if (!whole(input.estimate, 0)) {
    return bad("The estimate must be a whole number, not below zero.");
  }
  if (input.entries.some((e) => e.piece !== input.piece)) {
    return marketingRefuse("foreign-entry",
      "A cost entry belongs to another piece.");
  }
  const total = sums(input);
  if (total === "bad") return bad("A cost entry is not valid.");
  if (total === "large") return tooLarge();
  const marginFils = price - total.fils;
  return { ok: true, actualMicros: total.cost, actualFils: total.fils,
    marginFils, passedEstimate: total.cost > input.estimate,
    settlement: { piece: input.piece, price: input.price,
      actualCost: marketingFilsToMoney(total.fils)!,
      margin: marketingSignedMoney(marginFils)! } };
}
