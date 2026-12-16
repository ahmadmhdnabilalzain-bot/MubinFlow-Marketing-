// Proposal price. Rules held: items in the fixed price table sell at
// their fixed AED price (4hj, 4ho, 4hq, 4hs, 4hz, mirrored in
// org/prices.json); anything not in the table is the estimated API
// cost times five (LEDGER 4ch); outside talent is its price times 1.2
// (4hp); no minimum package price (4cl); one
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

/** The owner's multiplier on estimated API cost, for what the fixed
 * price table does not list (4ch). */
export const MARKETING_PROPOSAL_MULTIPLIER = 5;

/** Fixed selling prices in whole AED, plain, no VAT (4io). */
export const MARKETING_FIXED_PRICES = {
  "social-package-1": 5000, "social-package-2": 8000,
  "seo-geo": 1500, "scheduling": 800, "paid-ads": 3000,
  "logo-identity": 1500, "website": 2000, "hosting": 500,
  "extra-card-name": 10,
} as const;
export type MarketingFixedItem = keyof typeof MARKETING_FIXED_PRICES;

/** Services the agency does not sell (4ho, 4hq). */
export const MARKETING_NOT_OFFERED = [
  "email-marketing", "whatsapp-marketing",
] as const;

const FILS_PER_AED = 100;

export const MARKETING_PROPOSAL_CODES = [
  "bad-rate", "bad-piece", "bad-line", "too-large", "no-lines",
  "bad-price", "not-offered",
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

/** Outside talent: what the talent is paid, passed on at x 1.2 (4hp). */
export type MarketingTalentLine = { label: string; payoutFils: number };

export type MarketingProposalInput = {
  rate: MarketingRate;
  pieces: readonly MarketingProposalPiece[];
  passThrough?: readonly MarketingPassThrough[];
  talent?: readonly MarketingTalentLine[];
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
  talentFils: number;
  totalFils: number;
  total: string;
};

const whole = (n: number) => Number.isSafeInteger(n) && n >= 0;
const tooLarge = (): Refused => marketingRefuse("too-large",
  "An amount is too large to be money.");

/** Client price of one talent line: payout x 1.2, rounded up to a fil,
 * the same for every talent type (4hp). Null when not a valid amount. */
export function marketingTalentPriceFils(payoutFils: number): number | null {
  if (!whole(payoutFils) || !whole(payoutFils * 12)) return null;
  const price = Math.ceil(payoutFils * 12 / 10);
  return Number.isSafeInteger(price) ? price : null;
}

/** The quote check: an item in the fixed table is quoted at exactly its
 * fixed price, never at a multiple of its cost; email and WhatsApp are
 * not offered. Items not in the table go through the x 5 path. */
export function marketingCheckFixedLine(item: string, priceFils: number):
  { ok: true } | Refused {
  if ((MARKETING_NOT_OFFERED as readonly string[]).includes(item)) {
    return marketingRefuse("not-offered", `${item} is not offered.`);
  }
  const fixed = (MARKETING_FIXED_PRICES as Record<string, number>)[item];
  if (fixed === undefined) return marketingRefuse("bad-price",
    `${item} is not in the price table: price it at cost x 5.`);
  if (priceFils !== fixed * FILS_PER_AED) return marketingRefuse(
    "bad-price", `${item} sells at AED ${fixed}, no other amount.`);
  return { ok: true };
}

/** The margin flag (4hj, 4ho): a fixed-price item whose cost passes
 * half its price is flagged to the Managing Director before the quote
 * goes out. The price never changes; the flag only warns. */
export function marketingMarginFlag(item: MarketingFixedItem,
  costFils: number): { flag: boolean; marginFils: number } | Refused {
  if (!whole(costFils)) return marketingRefuse("bad-line",
    "A cost must be a whole number of fils.");
  const price = MARKETING_FIXED_PRICES[item] * FILS_PER_AED;
  return { flag: costFils * 2 > price, marginFils: price - costFils };
}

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
  if (input.pieces.length === 0 && !input.passThrough?.length
    && !input.talent?.length) {
    return marketingRefuse("no-lines", "A proposal needs at least one "
      + "piece, talent or pass-through line.");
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
  let talentFils = 0;
  for (const t of input.talent ?? []) {
    const price = marketingTalentPriceFils(t.payoutFils);
    if (price === null || t.label.trim() === "") return marketingRefuse(
      "bad-line", "A talent line needs a label and whole fils.");
    talentFils += price;
  }
  const totalFils = apiPriceFils + passThroughFils + talentFils;
  const total = totalFils > MARKETING_MAX_FILS ? null
    : marketingFilsToMoney(totalFils);
  if (total === null) return tooLarge();
  return { ok: true, lines, costFils, apiPriceFils, passThroughFils,
    talentFils, totalFils, total };
}
