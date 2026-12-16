// The cost sheet per piece and per month, and the price: cost x 5,
// rounded up to the next AED 10, no minimum (LEDGER 4cl). A floor in
// any line makes the price a "from" price.
import { outputFor } from "./network";
import { pieceLines, type Line, type Settings } from "./lines";
import type { PieceSpec } from "./shapes";

export const MARKUP = 5;
export const STEP_AED = 10;

/** Price in whole AED from a cost in AED micros. */
export function priceAed(costAedMicros: number): number {
  if (costAedMicros <= 0) return 0;
  return Math.ceil(costAedMicros * MARKUP / 1e6 / STEP_AED - 1e-9)
    * STEP_AED;
}

export interface PieceCost {
  id: string; kind: PieceSpec["kind"]; lines: Line[];
  /** The delivered size the piece is made and costed at. */
  width: number; height: number;
  costAedMicros: number; priceAed: number; floor: boolean;
}

export interface MonthCost {
  pieces: PieceCost[]; costAedMicros: number;
  /** The sum of the piece prices. */
  priceAed: number; floor: boolean;
}

export function costPiece(spec: PieceSpec, set: Settings): PieceCost {
  const lines = pieceLines(spec, set);
  const cost = lines.reduce((n, l) => n + l.aedMicros, 0);
  const o = outputFor(set.network, set.clientAsked4k);
  return { id: spec.id, kind: spec.kind, lines, costAedMicros: cost,
    width: o.width, height: o.height,
    priceAed: priceAed(cost), floor: lines.some((l) => l.floor) };
}

/** Edit hours to reframe a finished piece for one more platform. */
export const RESIZE_HOURS = 0.25;

/** One piece on several platforms: generated once, at the first
 * network's size, then one resize line for each other network. Never a
 * second generation (LEDGER 4df). */
export function costAcross(spec: PieceSpec, set: Settings,
  networks: string[]): PieceCost {
  const [first, ...rest] = [...new Set(networks)];
  if (!first) throw new Error("a piece goes to at least one network");
  const base = costPiece(spec, { ...set, network: first });
  const resizes: Line[] = rest.map((n) => {
    outputFor(n);
    return { key: `resize:${n}`, label: `resize for ${n}`,
      qty: RESIZE_HOURS, unit: "hour", floor: false,
      aedMicros: Math.ceil(RESIZE_HOURS * set.hourlyRateAed * 1e6
        - 1e-6) };
  });
  const lines = [...base.lines, ...resizes];
  const cost = lines.reduce((n, l) => n + l.aedMicros, 0);
  return { ...base, lines, costAedMicros: cost, priceAed: priceAed(cost) };
}

export function costMonth(specs: PieceSpec[], set: Settings): MonthCost {
  const pieces = specs.map((s) => costPiece(s, set));
  return { pieces, floor: pieces.some((p) => p.floor),
    costAedMicros: pieces.reduce((n, p) => n + p.costAedMicros, 0),
    priceAed: pieces.reduce((n, p) => n + p.priceAed, 0) };
}

const aed = (micros: number) => (micros / 1e6).toFixed(2);

/** A price, marked "from" when a floor sits under it. */
export const priceText = (aedPrice: number, floor: boolean) =>
  `${floor ? "from " : ""}AED ${aedPrice}`;

/** The sheet as plain text, one block a piece, floors marked. */
export function renderSheet(m: MonthCost): string {
  const out: string[] = [];
  for (const p of m.pieces) {
    out.push(`${p.id} (${p.kind}, ${p.width}x${p.height})`);
    for (const l of p.lines) {
      out.push(`  ${l.label}: ${l.qty} ${l.unit}, AED `
        + `${aed(l.aedMicros)}${l.floor ? " (floor)" : ""}`);
    }
    out.push(`  cost AED ${aed(p.costAedMicros)}, price `
      + priceText(p.priceAed, p.floor));
  }
  out.push(`month: cost AED ${aed(m.costAedMicros)}, price `
    + priceText(m.priceAed, m.floor));
  return out.join("\n");
}
