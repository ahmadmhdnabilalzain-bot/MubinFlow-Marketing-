// The cost sheet per piece and per month. It shows cost only: the
// price is never worked out from it (LEDGER 4ml); it is the owner's
// fixed price. A floor in any line makes the cost a "from" cost.
import { outputFor, STORY_NETWORK } from "./network";
import { pieceLines, type Line, type Settings } from "./lines";
import type { PieceSpec } from "./shapes";

export interface PieceCost {
  id: string; kind: PieceSpec["kind"]; lines: Line[];
  /** The delivered size the piece is made and costed at. */
  width: number; height: number;
  costAedMicros: number; floor: boolean;
}

export interface MonthCost {
  pieces: PieceCost[]; costAedMicros: number; floor: boolean;
}

export function costPiece(spec: PieceSpec, set: Settings): PieceCost {
  const lines = pieceLines(spec, set);
  const cost = lines.reduce((n, l) => n + l.aedMicros, 0);
  const o = outputFor(spec.kind === "story" ? STORY_NETWORK
    : set.network, set.clientAsked4k);
  return { id: spec.id, kind: spec.kind, lines, costAedMicros: cost,
    width: o.width, height: o.height,
    floor: lines.some((l) => l.floor) };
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
  return { ...base, lines, costAedMicros: cost };
}

export function costMonth(specs: PieceSpec[], set: Settings): MonthCost {
  const pieces = specs.map((s) => costPiece(s, set));
  return { pieces, floor: pieces.some((p) => p.floor),
    costAedMicros: pieces.reduce((n, p) => n + p.costAedMicros, 0) };
}

const aed = (micros: number) => (micros / 1e6).toFixed(2);

/** A cost, marked "from" when a floor sits under it. */
export const costText = (aedMicros: number, floor: boolean) =>
  `${floor ? "from " : ""}AED ${aed(aedMicros)}`;

/** The sheet as plain text, one block a piece, floors marked. */
export function renderSheet(m: MonthCost): string {
  const out: string[] = [];
  for (const p of m.pieces) {
    out.push(`${p.id} (${p.kind}, ${p.width}x${p.height})`);
    for (const l of p.lines) {
      out.push(`  ${l.label}: ${l.qty} ${l.unit}, AED `
        + `${aed(l.aedMicros)}${l.floor ? " (floor)" : ""}`);
    }
    out.push(`  cost ${costText(p.costAedMicros, p.floor)}`);
  }
  out.push(`month: cost ${costText(m.costAedMicros, m.floor)}`);
  return out.join("\n");
}
