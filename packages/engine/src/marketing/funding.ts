import type { MarketingUsdMicros } from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";

/** Why a funding figure could not be worked out. */
export const MARKETING_FUNDING_CODES = [
  "bad-attempts", "bad-factor", "bad-amount", "unknown-piece",
  "duplicate-step", "too-large",
] as const;
export type MarketingFundingCode = (typeof MARKETING_FUNDING_CODES)[number];
type Refused = MarketingRefusal<MarketingFundingCode>;

/** One reserved step's estimate, and the provider that will bill it. */
export type MarketingFundingLine = {
  provider: string;
  piece: string;
  step: string;
  estimate: MarketingUsdMicros;
};

/** What the engine needs to say what balances must hold. */
export type MarketingFundingInput = {
  lines: readonly MarketingFundingLine[];
  pieces: readonly { id: string; estimate: MarketingUsdMicros }[];
  balances: readonly { provider: string; balance: MarketingUsdMicros }[];
  settings: { attemptsPerStep: number; pieceCeilingFactor: number };
};

/** What one provider's balance must hold, against the balance given. */
export type MarketingFundingNeed = {
  provider: string;
  estimated: number;
  secondAttemptRoom: number;
  mustHold: number;
  balance: number | null;
  short: number;
};

const whole = (n: unknown, min = 0): n is number =>
  typeof n === "number" && Number.isSafeInteger(n) && n >= min;
const MAX = BigInt(Number.MAX_SAFE_INTEGER);
const ceilDiv = (a: bigint, b: bigint) => (a + b - 1n) / b;

function check(i: MarketingFundingInput): Refused | null {
  const { attemptsPerStep: n, pieceCeilingFactor: f } = i.settings;
  if (!whole(n, 1)) {
    return marketingRefuse("bad-attempts",
      "Attempts per step must be a whole number of at least one.");
  }
  if (!whole(f, 1)) {
    return marketingRefuse("bad-factor",
      "The piece ceiling factor must be a whole number of at least one.");
  }
  const amounts = [...i.lines.map((l) => l.estimate),
    ...i.pieces.map((p) => p.estimate), ...i.balances.map((b) => b.balance)];
  if (!amounts.every((a) => whole(a))) {
    return marketingRefuse("bad-amount",
      "Every amount must be a whole number of millionths.");
  }
  const ids = new Set(i.pieces.map((p) => p.id));
  if (i.lines.some((l) => !ids.has(l.piece))) {
    return marketingRefuse("unknown-piece", "A line names an unknown piece.");
  }
  const keys = i.lines.map((l) => `${l.piece}/${l.step}`);
  if (new Set(keys).size !== keys.length) {
    return marketingRefuse("duplicate-step",
      "A step of a piece appears on more than one line.");
  }
  return null;
}

/** The most a piece may spend, shared by provider, rounded up. */
function shares(i: MarketingFundingInput, piece: { id: string;
  estimate: number }): Map<string, bigint> | null {
  const mine = i.lines.filter((l) => l.piece === piece.id);
  const by = new Map<string, bigint>();
  for (const l of mine) {
    by.set(l.provider, (by.get(l.provider) ?? 0n) + BigInt(l.estimate));
  }
  const sum = [...by.values()].reduce((a, v) => a + v, 0n);
  const bySteps = sum * BigInt(i.settings.attemptsPerStep);
  const cap = BigInt(piece.estimate) *
    BigInt(i.settings.pieceCeilingFactor);
  const most = bySteps < cap ? bySteps : cap;
  const out = new Map<string, bigint>();
  for (const [provider, v] of by) {
    out.set(provider, sum === 0n ? 0n : ceilDiv(most * v, sum));
  }
  return [...out.values()].some((v) => v > MAX) ? null : out;
}

/**
 * What each provider's balance must hold: for every piece, the most its
 * rules let it spend (the smaller of each step's estimate times the
 * attempts per step, summed, and the piece's estimate times the ceiling
 * factor), shared by provider in proportion to the steps' estimates and
 * rounded up to a millionth. A figure for the operator, never an order.
 */
export function marketingFundingNeed(input: MarketingFundingInput):
  { ok: true; providers: MarketingFundingNeed[] } | Refused {
  const wrong = check(input);
  if (wrong) return wrong;
  const estimated = new Map<string, bigint>();
  const must = new Map<string, bigint>();
  for (const l of input.lines) {
    estimated.set(l.provider,
      (estimated.get(l.provider) ?? 0n) + BigInt(l.estimate));
  }
  for (const piece of input.pieces) {
    const part = shares(input, piece);
    if (!part) return tooLarge();
    for (const [p, v] of part) must.set(p, (must.get(p) ?? 0n) + v);
  }
  const rows: MarketingFundingNeed[] = [];
  for (const provider of [...estimated.keys()].sort()) {
    const est = estimated.get(provider)!;
    const hold = must.get(provider) ?? 0n;
    const mustHold = hold > est ? hold : est;
    const held = input.balances.filter((b) => b.provider === provider);
    const balance = held.reduce((a, b) => a + BigInt(b.balance), 0n);
    if (mustHold > MAX || balance > MAX) return tooLarge();
    const short = mustHold > balance ? mustHold - balance : 0n;
    rows.push({ provider, estimated: Number(est),
      secondAttemptRoom: Number(mustHold - est), mustHold: Number(mustHold),
      balance: held.length ? Number(balance) : null,
      short: Number(held.length ? short : mustHold) });
  }
  return { ok: true, providers: rows };
}

function tooLarge(): Refused {
  return marketingRefuse("too-large",
    "An amount is too large to add up safely.");
}
