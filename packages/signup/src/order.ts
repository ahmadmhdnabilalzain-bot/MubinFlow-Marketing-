// A client's chosen tier made into an order of lines. The tier's own
// lines reach this file through `TierLines` and `tierLinesFrom`, the
// one place that knows the shape of a tier row of the agency
// recommendation. Prices are net; VAT is a line of its own. Money
// passed to a platform for boosting is its own line, passed on at
// cost: it is left out of the VAT base until the owner's accountant
// says how it is treated.
import type {
  MarketingSignupLine, MarketingSignupOrder, MarketingSignupService,
} from "@payroll/contract";
import { taxOn, toFils } from "./money";

/** The pieces of a line in a period of this many days: its pieces a
 * week times days/7, floored (the host rule of the tiers). */
export const piecesIn = (perWeek: number, days: number) =>
  Math.floor((perWeek * days) / 7);

export type TierPiece = {
  platform: string; kind: string; presents: string;
  lengthSeconds?: number; perWeek: number; priceEach: string;
};
export type TierService = {
  service: string; workId: string; name: string; priceForPeriod: string;
};
export type TierLines = {
  tier: string; pieces: TierPiece[]; boosting: string;
  services: TierService[];
};

/** An order before it is stored: lines, VAT, sums. */
export type OrderDraft = Pick<MarketingSignupOrder,
  "tier" | "lines" | "netFils" | "vat" | "grossFils">
  & { service?: MarketingSignupService };

const PRESENT = {
  "picture-post": "picture post", "carousel": "carousel post",
  "reel": "reel", "short-film": "short film", "story": "story",
  "creator-film": "creator-style film",
} as Record<string, string>;

/** Reads a tier row of the agency recommendation, or null when a
 * field is missing. */
export function tierLinesFrom(t: unknown): TierLines | null {
  const r = t as Partial<Record<string, unknown>> | null;
  if (!r || typeof r.tier !== "string") return null;
  const plan = Array.isArray(r.plan) ? r.plan as TierPiece[] : [];
  const services = Array.isArray(r.services)
    ? (r.services as TierService[]) : [];
  const boosting = typeof r.boostingForPeriod === "string"
    ? r.boostingForPeriod : "0.00";
  return { tier: r.tier, pieces: plan, boosting, services };
}

function pieceName(p: TierPiece): string {
  const len = p.lengthSeconds ? `, ${p.lengthSeconds} seconds` : "";
  return `${PRESENT[p.presents] ?? p.presents} on ${p.platform}${len}`;
}

const line = (kind: MarketingSignupLine["kind"], description: string,
  quantity: number, unitFils: number): MarketingSignupLine => ({
  kind, description, quantity, unitFils, netFils: unitFils * quantity,
  ...(kind === "boosting"
    ? { taxNote: "to-be-confirmed-by-accountant" as const } : {}),
});

function lines(t: TierLines, days: number):
MarketingSignupLine[] | null {
  const out: MarketingSignupLine[] = [];
  for (const p of t.pieces) {
    const unit = toFils(p.priceEach);
    const n = piecesIn(p.perWeek, days);
    if (unit === null) return null;
    if (n > 0) out.push(line("content", pieceName(p), n, unit));
  }
  const boost = toFils(t.boosting);
  if (boost === null) return null;
  if (boost > 0) {
    out.push(line("boosting", "Boosting of published pieces", 1, boost));
  }
  for (const s of t.services) {
    const unit = toFils(s.priceForPeriod);
    if (unit === null) return null;
    out.push(line("service", s.name, 1, unit));
  }
  return out;
}

/** The order of a tier for a period of `days`, or null when a price is
 * not an amount or the order is empty. VAT is added to the net at
 * `rateBp`. */
export function buildOrder(t: TierLines, rateBp: number, days: number):
OrderDraft | null {
  const ls = lines(t, days);
  if (!ls || ls.length === 0) return null;
  const netFils = ls.reduce((a, l) => a + l.netFils, 0);
  const boosting = ls.filter((l) => l.kind === "boosting")
    .reduce((a, l) => a + l.netFils, 0);
  const amountFils = taxOn(netFils - boosting, rateBp);
  return { tier: t.tier, lines: ls, netFils,
    vat: { rateBp, amountFils }, grossFils: netFils + amountFils };
}

/** The order of the study fee: one line, with VAT added to it. */
export function studyOrder(feeFils: number, rateBp: number): OrderDraft {
  const amountFils = taxOn(feeFils, rateBp);
  return { tier: "study", lines: [{ kind: "study", quantity: 1,
    description: "Study of your business and its recommendation",
    unitFils: feeFils, netFils: feeFils }], netFils: feeFils,
  vat: { rateBp, amountFils }, grossFils: feeFils + amountFils };
}
