// Proposal price. Rules held: the selling price is the estimated API
// cost times five (LEDGER 4ch); no minimum package price (4cl); one
// piece is made once and resized per platform, each resize at its own
// unit price (4df). Third-party costs are separate lines at cost, not
// multiplied (4ch, owner's later words). Figures are computed here from
// records, never taken from the agent's text.
import type { MarketingRate } from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import {
  MARKETING_MAX_FILS, marketingFilsToMoney, marketingRateScaled,
  marketingUsdToFils,
} from "./plan-size";

/** The owner's multiplier on estimated API cost (4ch). */
export const MARKETING_PROPOSAL_MULTIPLIER = 5;

export const MARKETING_PROPOSAL_CODES = [
  "bad-rate", "bad-piece", "bad-line", "too-large", "no-lines",
] as const;
export type MarketingProposalCode =
  (typeof MARKETING_PROPOSAL_CODES)[number];
type Refused = MarketingRefusal<MarketingProposalCode>;

/** One post: one generation, then a resize for each further platform. */
export type MarketingProposalPiece = {
  id: string;
  /** Estimated API cost of making the piece once, in USD micros. */
  generateMicros: number;
  /** Estimated API cost of one resize, in USD micros. */
  resizeMicros: number;
  /** Platforms it is published on: at least one. */
  platforms: number;
};

/** A cost that is billed at what it costs us (ad spend, licences). */
export type MarketingPassThrough = { label: string; fils: number };

export type MarketingProposalInput = {
  rate: MarketingRate;
  pieces: readonly MarketingProposalPiece[];
  passThrough?: readonly MarketingPassThrough[];
};

export type MarketingProposalLine = {
  id: string; apiCostMicros: number; costFils: number; priceFils: number;
};

export type MarketingProposalPrice = {
  ok: true;
  lines: MarketingProposalLine[];
  /** Our API cost in fils, before the multiplier. */
  costFils: number;
  /** The multiplied part, in fils. */
  apiPriceFils: number;
  passThroughFils: number;
  totalFils: number;
  total: string;
};

const whole = (n: number) => Number.isSafeInteger(n) && n >= 0;
const tooLarge = (): Refused => marketingRefuse("too-large",
  "An amount is too large to be money.");

/** API cost in micros of one piece: one generation plus its resizes. */
export function marketingPieceApiMicros(p: MarketingProposalPiece):
  number | null {
  if (!whole(p.generateMicros) || !whole(p.resizeMicros)
    || !Number.isSafeInteger(p.platforms) || p.platforms < 1) return null;
  const sum = p.generateMicros + p.resizeMicros * (p.platforms - 1);
  return Number.isSafeInteger(sum) ? sum : null;
}

/** Price a package: each piece costed once with its resizes, the sum
 * times five, and pass-through lines added at cost. No minimum. */
export function marketingProposalPrice(input: MarketingProposalInput):
  MarketingProposalPrice | Refused {
  const rate = marketingRateScaled(input.rate);
  if (rate === null) return marketingRefuse("bad-rate",
    "The exchange rate must be a decimal above zero.");
  if (input.pieces.length === 0 && !input.passThrough?.length) {
    return marketingRefuse("no-lines", "A proposal needs at least one "
      + "piece or one pass-through line.");
  }
  const lines: MarketingProposalLine[] = [];
  let costFils = 0; let apiPriceFils = 0;
  for (const p of input.pieces) {
    const micros = marketingPieceApiMicros(p);
    if (micros === null) return marketingRefuse("bad-piece",
      `Piece ${p.id} has a cost or platform count that is not valid.`);
    const cost = marketingUsdToFils(micros, rate);
    const price = marketingUsdToFils(micros, rate,
      MARKETING_PROPOSAL_MULTIPLIER);
    if (cost === null || price === null) return tooLarge();
    lines.push({ id: p.id, apiCostMicros: micros, costFils: cost,
      priceFils: price });
    costFils += cost; apiPriceFils += price;
  }
  let passThroughFils = 0;
  for (const t of input.passThrough ?? []) {
    if (!whole(t.fils) || t.label.trim() === "") return marketingRefuse(
      "bad-line", "A pass-through line needs a label and whole fils.");
    passThroughFils += t.fils;
  }
  const totalFils = apiPriceFils + passThroughFils;
  const total = totalFils > MARKETING_MAX_FILS ? null
    : marketingFilsToMoney(totalFils);
  if (total === null) return tooLarge();
  return { ok: true, lines, costFils, apiPriceFils, passThroughFils,
    totalFils, total };
}
