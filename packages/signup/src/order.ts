// A client's chosen tier made into an order of lines. The tier's own
// lines reach this file through `TierLines` and `tierLinesFrom`, the
// one place that knows the shape of a tier, so a change in the tier's
// record changes this file only.
import { fromFils, taxOn, toFils, type Fils } from "./money";

/** Weeks of publishing in one paid period (one month). */
export const WEEKS_PER_PERIOD = 4;

export type TierPiece = {
  platform: string; kind: string; presents: string;
  lengthSeconds?: number; perWeek: number; priceEach: string;
};
export type TierService = {
  workId: string; name: string; priceMonthly: string;
};
export type TierLines = {
  tier: string; pieces: TierPiece[]; boosting: string;
  services: TierService[];
};

/** One line of an order. `unit` and `net` are fils. */
export type OrderLine = {
  kind: "content" | "boosting" | "service";
  description: string; quantity: number; unit: Fils; net: Fils;
};

/** An order: lines, VAT and the sum due, all in fils. */
export type Order = {
  tier: string; lines: OrderLine[]; net: Fils;
  vat: { rateBp: number; amount: Fils }; gross: Fils;
};

const PRESENT = {
  "picture-post": "picture post", "carousel": "carousel post",
  "reel": "reel", "short-film": "short film", "story": "story",
  "creator-film": "creator-style film",
} as Record<string, string>;

/** Reads a tier's lines from a tier record (the agency
 * recommendation's `tiers` row), or null when a field is missing. */
export function tierLinesFrom(t: unknown): TierLines | null {
  const r = t as Partial<Record<string, unknown>> | null;
  if (!r || typeof r.tier !== "string") return null;
  const plan = Array.isArray(r.plan) ? r.plan as TierPiece[] : [];
  const services = Array.isArray(r.services)
    ? (r.services as TierService[]) : [];
  const boosting = typeof r.monthlyBoosting === "string"
    ? r.monthlyBoosting : "0.00";
  return { tier: r.tier, pieces: plan, boosting, services };
}

function pieceName(p: TierPiece): string {
  const len = p.lengthSeconds ? `, ${p.lengthSeconds} seconds` : "";
  return `${PRESENT[p.presents] ?? p.presents} on ${p.platform}${len}`;
}

function lines(t: TierLines): OrderLine[] | null {
  const out: OrderLine[] = [];
  for (const p of t.pieces) {
    const unit = toFils(p.priceEach);
    if (unit === null) return null;
    const quantity = p.perWeek * WEEKS_PER_PERIOD;
    out.push({ kind: "content", description: pieceName(p), quantity,
      unit, net: unit * quantity });
  }
  const boost = toFils(t.boosting);
  if (boost === null) return null;
  if (boost > 0) out.push({ kind: "boosting", quantity: 1, unit: boost,
    description: "Boosting of published pieces", net: boost });
  for (const s of t.services) {
    const unit = toFils(s.priceMonthly);
    if (unit === null) return null;
    out.push({ kind: "service", description: s.name, quantity: 1, unit,
      net: unit });
  }
  return out;
}

/** The order of a tier for one period, or null when a price is not an
 * amount or the order is empty. VAT is added to the net at `rateBp`. */
export function buildOrder(t: TierLines, rateBp: number): Order | null {
  const ls = lines(t);
  if (!ls || ls.length === 0) return null;
  const net = ls.reduce((a, l) => a + l.net, 0);
  const amount = taxOn(net, rateBp);
  return { tier: t.tier, lines: ls, net, vat: { rateBp, amount },
    gross: net + amount };
}

/** An order as plain text amounts, for a page. */
export function orderShown(o: Order) {
  return { tier: o.tier, net: fromFils(o.net), gross: fromFils(o.gross),
    vat: fromFils(o.vat.amount),
    lines: o.lines.map((l) => ({ ...l, unit: fromFils(l.unit),
      net: fromFils(l.net) })) };
}
