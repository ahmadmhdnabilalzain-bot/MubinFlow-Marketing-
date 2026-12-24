// Proposal price. No price is ever cost times a number (LEDGER 4ml):
// an item in the fixed price table sells at its fixed AED price (4hj,
// 4ho, 4hs, 4hz, read from org/prices.json; scheduling is inside the
// content packages, 4ul, and the ads service is quoted, 4un, 4uo);
// outside talent is its price times 1.2 (4hp); anything else is refused
// with `no-price`, for the owner to set. Cost is still worked out, to
// show the margin and flag a cost above half the price (4hj, 4ho),
// never to set a price. One piece is made once and resized per platform,
// each resize at its own cost (4df). Third-party costs are separate
// lines at cost. Figures are computed here from records, never taken
// from the agent's text.
import type { MarketingRate } from "@payroll/contract";
import table from "../../../../org/prices.json";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import {
  MARKETING_MAX_FILS, marketingFilsToMoney, marketingRateScaled,
  marketingUsdToFils,
} from "./plan-size";

export type MarketingFixedItem = "social-package-1"
  | "social-package-2" | "seo-geo" | "logo-identity" | "website"
  | "extra-card-name";

type Row = { id: string; price: number; held?: boolean };
const ROWS: readonly Row[] = table.items;

/** Selling prices in whole AED, plain, no VAT (4io), as org/prices.json
 * holds them. 0 means not set yet, never free (5ca). */
export const MARKETING_FIXED_PRICES = Object.freeze(Object.fromEntries(
  ROWS.map((r) => [r.id, r.price]))) as
  Readonly<Record<MarketingFixedItem, number>>;

/** Whether a live order may not be told or charged the item's price:
 * held until its cost is measured (4ro), or not set yet (5ca).
 * `held` is a second lock on purpose, not a leftover: it is lifted with
 * the price when the owner names one. */
export const marketingPriceHeld = (item: string): boolean =>
  ROWS.some((r) => r.id === item && (r.held === true || r.price === 0));

/** Services the agency does not sell (4ho, 4hq). */
export const MARKETING_NOT_OFFERED = [
  "email-marketing", "whatsapp-marketing",
] as const;

/** What an item with no price is told (4ml). */
export const MARKETING_NO_PRICE_TEXT = "no price: the owner sets it";

/** What stands where a price would, while none is set (5ca). */
export const MARKETING_PRICE_NOT_SET = "price not set yet";

const FILS_PER_AED = 100;

export const MARKETING_PROPOSAL_CODES = [
  "bad-rate", "bad-piece", "bad-line", "too-large", "no-lines",
  "bad-price", "not-offered", "no-price",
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

/** One thing sold: an item of the fixed table, `count` times. Its
 * pieces carry our API cost only, to show the margin; they never set
 * the price. */
export type MarketingProposalItem = {
  item: string;
  count?: number;
  pieces?: readonly MarketingProposalPiece[];
};

export type MarketingProposalInput = {
  rate: MarketingRate;
  items: readonly MarketingProposalItem[];
  passThrough?: readonly MarketingPassThrough[];
  talent?: readonly MarketingTalentLine[];
};

export type MarketingProposalLine = {
  item: string; count: number; apiCostMicros: number; costFils: number;
  priceFils: number; marginFils: number;
  /** Cost above half the price: shown to the Managing Director. */
  flag: boolean;
};

export type MarketingProposalPrice = {
  ok: true;
  lines: MarketingProposalLine[];
  /** Our API cost in fils: shown, never a price. */
  costFils: number;
  /** The fixed-table part of the price, in fils. */
  fixedPriceFils: number;
  /** Fixed-table price less our cost, in fils. */
  marginFils: number;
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

/** The fixed price of an item in fils. An item the agency does not
 * sell is refused `not-offered`; an item not in the table, or whose
 * price is not set yet, is refused `no-price`: nothing is guessed
 * (4ml). Only a practice order takes an unset price, as 0 (5ca). */
export function marketingFixedPriceFils(item: string, practice = false):
  { ok: true; fils: number } | Refused {
  if ((MARKETING_NOT_OFFERED as readonly string[]).includes(item)) {
    return marketingRefuse("not-offered", `${item} is not offered.`);
  }
  const fixed = (MARKETING_FIXED_PRICES as Record<string, number>)[item];
  if (fixed === undefined) return marketingRefuse("no-price",
    `${item}: ${MARKETING_NO_PRICE_TEXT}.`);
  if (fixed === 0 && !practice) return marketingRefuse("no-price",
    `${item}: ${MARKETING_PRICE_NOT_SET}.`);
  return { ok: true, fils: fixed * FILS_PER_AED };
}

/** The quote check: an item in the fixed table is quoted at exactly its
 * fixed price; email and WhatsApp are not offered; anything else has
 * no price. */
export function marketingCheckFixedLine(item: string, priceFils: number):
  { ok: true } | Refused {
  const fixed = marketingFixedPriceFils(item);
  if (!fixed.ok) return fixed;
  if (priceFils !== fixed.fils) return marketingRefuse("bad-price",
    `${item} sells at AED ${fixed.fils / FILS_PER_AED}, no other amount.`);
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
  return { flag: price > 0 && costFils * 2 > price,
    marginFils: price - costFils };
}

/** API cost in micros of one piece: one generation plus its resizes. */
export function marketingPieceApiMicros(p: MarketingProposalPiece):
  number | null {
  if (!whole(p.generateMicros) || !whole(p.resizeMicros)
    || !Number.isSafeInteger(p.platforms) || p.platforms < 1) return null;
  const sum = p.generateMicros + p.resizeMicros * (p.platforms - 1);
  return Number.isSafeInteger(sum) ? sum : null;
}

/** Our API cost of a list of pieces, in micros and in fils at the rate.
 * A cost only: it sets no price. */
export function marketingPiecesCost(
  pieces: readonly MarketingProposalPiece[], rate: MarketingRate):
  { ok: true; micros: number; fils: number } | Refused {
  const scaled = marketingRateScaled(rate);
  if (scaled === null) return marketingRefuse("bad-rate",
    "The exchange rate must be a decimal above zero.");
  let micros = 0;
  for (const p of pieces) {
    const m = marketingPieceApiMicros(p);
    if (m === null) return marketingRefuse("bad-piece",
      `Piece ${p.id} has a cost or platform count that is not valid.`);
    micros += m;
  }
  const fils = marketingUsdToFils(micros, scaled);
  if (!Number.isSafeInteger(micros) || fils === null) return tooLarge();
  return { ok: true, micros, fils };
}

function priceLine(it: MarketingProposalItem, rate: MarketingRate):
  MarketingProposalLine | Refused {
  const count = it.count ?? 1;
  if (!Number.isSafeInteger(count) || count < 1) return marketingRefuse(
    "bad-line", `${it.item} needs a whole count of at least one.`);
  const fixed = marketingFixedPriceFils(it.item);
  if (!fixed.ok) return fixed;
  const cost = marketingPiecesCost(it.pieces ?? [], rate);
  if (!cost.ok) return cost;
  const priceFils = fixed.fils * count;
  if (!Number.isSafeInteger(priceFils)) return tooLarge();
  return { item: it.item, count, apiCostMicros: cost.micros,
    costFils: cost.fils, priceFils, marginFils: priceFils - cost.fils,
    flag: cost.fils * 2 > priceFils };
}

/** Price a proposal: each item at its fixed price, outside talent at
 * its price plus 20%, pass-through lines at cost. Our API cost is
 * worked out for the margin and its flag, never to set a price. */
export function marketingProposalPrice(input: MarketingProposalInput):
  MarketingProposalPrice | Refused {
  if (marketingRateScaled(input.rate) === null) return marketingRefuse(
    "bad-rate", "The exchange rate must be a decimal above zero.");
  if (input.items.length === 0 && !input.passThrough?.length
    && !input.talent?.length) {
    return marketingRefuse("no-lines", "A proposal needs at least one "
      + "item, talent or pass-through line.");
  }
  const lines: MarketingProposalLine[] = [];
  let costFils = 0; let fixedPriceFils = 0;
  for (const it of input.items) {
    const line = priceLine(it, input.rate);
    if (!("item" in line)) return line;
    lines.push(line);
    costFils += line.costFils; fixedPriceFils += line.priceFils;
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
  const totalFils = fixedPriceFils + passThroughFils + talentFils;
  const total = totalFils > MARKETING_MAX_FILS ? null
    : marketingFilsToMoney(totalFils);
  if (total === null) return tooLarge();
  return { ok: true, lines, costFils, fixedPriceFils,
    marginFils: fixedPriceFils - costFils, passThroughFils, talentFils,
    totalFils, total };
}
