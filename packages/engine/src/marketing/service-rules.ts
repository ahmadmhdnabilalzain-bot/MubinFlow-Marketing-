// Rules of the standalone services sold in advance (LEDGER 4dw, 4ea,
// 4eb, 4ml): the price of an inquiry (fixed table only), the free
// checks before any estimate is made, the terms gate, when an order is
// in force, and whether the feedback of a revision round is
// specific and within the brief.
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import { marketingFilsToMoney, marketingRateScaled, marketingUsdToFils }
  from "./plan-size";
import { marketingChargeCounts } from "./billing-rules";
import {
  MARKETING_NO_PRICE_TEXT, marketingFixedPriceFils,
} from "./proposal-price";

type Rate = Parameters<typeof marketingRateScaled>[0];
type Why = "bad-money" | "bad-rate" | "too-large" | "no-work"
  | "no-price";

/** The item of the owner's fixed table each route is sold as (4ho).
 * A route not here has no price: the owner sets it (4ml). */
export const MARKETING_ROUTE_ITEM: Record<string, string> = {
  website: "website", logo: "logo-identity",
};

/** Our cost of a sheet in fils, shown with the margin; never a price. */
function costOf(micros: number, rate: Rate):
  { ok: true; fils: number } | MarketingRefusal<Why> {
  const r = marketingRateScaled(rate);
  if (r === null) return marketingRefuse("bad-rate",
    "The exchange rate must be a decimal above zero.");
  const fils = marketingUsdToFils(micros, r);
  return fils === null ? marketingRefuse("too-large",
    "The cost cannot be money.") : { ok: true, fils };
}

/** The price of an order: the owner's fixed price of its route. The
 * sheet's cost is worked out only to show the margin and flag a cost
 * above half the price (4hj, 4ho); it never sets the price (4ml). A
 * route not in the fixed table is refused `no-price`. */
export function marketingServicePrice(input: {
  route: string; workMicros: number; roundMicros: number; rate: Rate;
  /** A dry run takes a price not set yet as 0 (5ca). */
  practice?: boolean;
}): { ok: true; price: string; priceFils: number; costFils: number;
  marginFils: number; flag: boolean }
  | MarketingRefusal<Why> {
  if (!(input.workMicros > 0)) {
    return marketingRefuse("no-work", "The sheet has no work to price.");
  }
  const item = MARKETING_ROUTE_ITEM[input.route];
  if (item === undefined) return marketingRefuse("no-price",
    `${input.route}: ${MARKETING_NO_PRICE_TEXT}.`);
  const fixed = marketingFixedPriceFils(item, input.practice);
  if (!fixed.ok) return marketingRefuse("no-price", fixed.message);
  const cost = costOf(input.workMicros + input.roundMicros, input.rate);
  if (!cost.ok) return cost;
  const price = marketingFilsToMoney(fixed.fils);
  if (!price) return marketingRefuse("too-large",
    "The price cannot be money.");
  return { ok: true, price, priceFils: fixed.fils, costFils: cost.fils,
    marginFils: fixed.fils - cost.fils,
    flag: fixed.fils > 0 && cost.fils * 2 > fixed.fils };
}

/** The price of work beyond the estimate (a new order, 4ea): open,
 * the owner's. It is given in whole fils and never worked out from
 * cost; a missing or zero price is refused `no-price`. The cost is
 * shown with the margin. */
export function marketingChangePrice(input: {
  priceFils: number; workMicros: number; rate: Rate;
}): { ok: true; price: string; priceFils: number; costFils: number;
  marginFils: number; flag: boolean }
  | MarketingRefusal<Why> {
  const fils = input.priceFils;
  if (!Number.isSafeInteger(fils) || fils <= 0) {
    return marketingRefuse("no-price",
      `A new order: ${MARKETING_NO_PRICE_TEXT}.`);
  }
  const cost = costOf(input.workMicros, input.rate);
  if (!cost.ok) return cost;
  const price = marketingFilsToMoney(fils);
  return price ? { ok: true, price, priceFils: fils, costFils: cost.fils,
    marginFils: fils - cost.fils, flag: cost.fils * 2 > fils }
    : marketingRefuse("too-large", "The price cannot be money.");
}

/** What an estimate needs to be counted, by route: an inquiry too
 * thin to count gets these questions first, never a guess. */
export const MARKETING_INQUIRY_NEEDS: Record<string, readonly string[]> = {
  website: ["pageCount", "languages", "usageList", "colours"],
  logo: ["markName", "languages", "usageList", "colours"],
  profile: ["sector", "pageCount", "languages", "kitItems"],
};

/** The fields still missing from an inquiry, or an empty list. */
export function marketingInquiryGaps(route: string,
  scope: Record<string, unknown>): string[] {
  const needs = MARKETING_INQUIRY_NEEDS[route];
  if (!needs) return ["route"];
  return needs.filter((k) => {
    const v = scope[k];
    if (Array.isArray(v)) return v.length === 0;
    if (typeof v === "number") return !(v > 0);
    return typeof v !== "string" || v.trim() === "";
  });
}

/** Whether the terms were shown and accepted: the wording the client
 * saw is the wording we hold. */
export function marketingTermsGate(input: {
  accepted: boolean; shownHash: string; heldHash: string;
}): "ok" | "not-accepted" | "terms-changed" {
  if (!input.accepted) return "not-accepted";
  return input.shownHash === input.heldHash ? "ok" : "terms-changed";
}

/** An order is in force only once its charge has succeeded. */
export function marketingServiceInForce(input: {
  hasEstimate: boolean; chargeState?: string | undefined;
}): boolean {
  return input.hasEstimate
    && marketingChargeCounts(input.chargeState ?? "");
}

/** The charge equals the estimate or the new order, to the fil. */
export function marketingServiceAmountOk(input: {
  charged: string; due: string;
}): boolean {
  return input.charged === input.due && /^\d+\.\d{2}$/.test(input.due);
}

/** One point of revision feedback. */
export type MarketingRevisionPoint = {
  target: string; change: string; kind?: string | undefined;
};

const VAGUE = [
  "make it better", "more pop", "not feeling it", "something else",
  "i don't like", "i do not like", "improve it", "fresh", "wow",
  "make it nicer", "redo", "start again", "from scratch",
];
const NEW_DIRECTION = ["new direction", "different concept",
  "change the brief", "new idea", "another style", "full rework",
  "rebrand", "start over", "from scratch"];

const WORD_CHAR = "[\\p{L}\\p{N}]";
/** A vague phrase counts as whole words only: "freshly" is not "fresh". */
const says = (text: string, phrase: string) => new RegExp(
  `(?<!${WORD_CHAR})${phrase}(?!${WORD_CHAR})`, "u").test(text);

/** Whether feedback may start a revision round: every point names
 * a delivered item and says what to change in words that can be done;
 * nothing is a new direction. Vague points are listed to be asked
 * again; new directions are listed for a new order. */
export function marketingRevisionCheck(input: {
  points: readonly MarketingRevisionPoint[];
  delivered: readonly string[]; roundsLeft: number;
}): { verdict: "start" | "clarify" | "request-routing" | "no-round";
  vague: string[]; outside: string[] } {
  if (input.roundsLeft < 1) {
    return { verdict: "no-round", vague: [], outside: [] };
  }
  const vague: string[] = [];
  const outside: string[] = [];
  for (const p of input.points) {
    const t = p.change.toLowerCase();
    const words = t.split(/\s+/).filter(Boolean).length;
    if (NEW_DIRECTION.some((v) => t.includes(v))
      || p.kind === "new-direction") {
      outside.push(p.target);
    } else if (!input.delivered.includes(p.target) || words < 4
      || VAGUE.some((v) => says(t, v))) {
      vague.push(p.target || "(no item named)");
    }
  }
  if (input.points.length === 0) {
    return { verdict: "clarify", vague: ["(no points)"], outside };
  }
  if (outside.length > 0) return { verdict: "request-routing", vague, outside };
  return { verdict: vague.length > 0 ? "clarify" : "start", vague, outside };
}
