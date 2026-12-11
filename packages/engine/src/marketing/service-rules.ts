// Rules of the standalone services sold in advance (LEDGER 4dw, 4ea,
// 4eb): the price from an inquiry, the free checks before any estimate
// is made, the terms gate, when an order is in force, and whether the
// feedback of the one free revision is specific and within the brief.
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import { marketingFilsToMoney, marketingTopUpPrice }
  from "./plan-size";
import { marketingChargeCounts } from "./billing-rules";

type Terms = Parameters<typeof marketingTopUpPrice>[0];
type Rate = Terms["rate"];

const TEN_AED = 1000; // fils
const upTen = (fils: number) => Math.ceil(fils / TEN_AED) * TEN_AED;

/** The price of an order: the work at cost times the multiplier and
 * the one sold round apart, each rounded up to AED 10. Provider fees
 * are never part of it (4dy). */
export function marketingServicePrice(input: {
  workMicros: number; roundMicros: number; rate: Rate;
  multiplier: number;
}): { ok: true; price: string; roundsPrice: string; priceFils: number }
  | MarketingRefusal<"bad-money" | "bad-estimate" | "bad-rate"
    | "bad-multiplier" | "too-large" | "no-work"> {
  if (!(input.workMicros > 0)) {
    return marketingRefuse("no-work", "The sheet has no work to price.");
  }
  const one = (m: number) => marketingTopUpPrice({ rate: input.rate,
    multiplier: input.multiplier, pieces: [{ id: "x", estimate: m }] });
  const w = one(input.workMicros);
  if (!w.ok) return w;
  const r = one(input.roundMicros);
  if (!r.ok) return r;
  const rounds = upTen(r.priceFils);
  const total = upTen(w.priceFils) + rounds;
  const price = marketingFilsToMoney(total);
  const apart = marketingFilsToMoney(rounds);
  if (!price || !apart || rounds === 0) {
    return marketingRefuse("too-large", "The price cannot be money.");
  }
  return { ok: true, price, roundsPrice: apart, priceFils: total };
}

/** The price of work beyond the estimate (a change order): cost times
 * the multiplier, rounded up to AED 10, no rounds line. */
export function marketingChangePrice(input: {
  workMicros: number; rate: Rate; multiplier: number;
}): { ok: true; price: string; priceFils: number }
  | MarketingRefusal<"bad-money" | "bad-estimate" | "bad-rate"
    | "bad-multiplier" | "too-large" | "no-work"> {
  if (!(input.workMicros > 0)) {
    return marketingRefuse("no-work", "The change has no work to price.");
  }
  const w = marketingTopUpPrice({ rate: input.rate,
    multiplier: input.multiplier,
    pieces: [{ id: "x", estimate: input.workMicros }] });
  if (!w.ok) return w;
  const fils = upTen(w.priceFils);
  const price = marketingFilsToMoney(fils);
  return price ? { ok: true, price, priceFils: fils }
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

/** The charge equals the estimate or the change order, to the fil. */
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

/** Whether feedback may start the one free revision: every point names
 * a delivered item and says what to change in words that can be done;
 * nothing is a new direction. Vague points are listed to be asked
 * again; new directions are listed for a change order. */
export function marketingRevisionCheck(input: {
  points: readonly MarketingRevisionPoint[];
  delivered: readonly string[]; roundsLeft: number;
}): { verdict: "start" | "clarify" | "change-order" | "no-round";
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
      || VAGUE.some((v) => t.includes(v))) {
      vague.push(p.target || "(no item named)");
    }
  }
  if (input.points.length === 0) {
    return { verdict: "clarify", vague: ["(no points)"], outside };
  }
  if (outside.length > 0) return { verdict: "change-order", vague, outside };
  return { verdict: vague.length > 0 ? "clarify" : "start", vague, outside };
}
