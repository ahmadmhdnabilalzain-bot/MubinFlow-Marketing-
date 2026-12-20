// The quote reads the sheet (LEDGER 4fx): the pieces the engine's
// proposal shows its margin from are the cost sheet's own pieces, every
// call and resize on it, never a figure typed beside it. A cost only;
// the price stays the owner's fixed price (4ml).
import { USD_AED } from "./lines";
import type { MonthCost } from "./sheet";

/** The engine's proposal piece, in shape (the engine is not imported:
 * the check that the two agree is the test in this package). */
export type QuotePiece = {
  id: string; generateMicros: number; resizeMicros: number;
  platforms: number;
};

/** One piece of the proposal for each piece of the sheet. The sheet's
 * cost already holds the resizes (costAcross), so it is carried whole
 * as the one generation, and rounded up to a whole micro of a dollar
 * so the quote is never below the sheet. */
export function quotePieces(m: MonthCost): QuotePiece[] {
  return m.pieces.map((p) => ({ id: p.id, platforms: 1, resizeMicros: 0,
    generateMicros: Math.ceil(p.costAedMicros / USD_AED - 1e-6) }));
}
