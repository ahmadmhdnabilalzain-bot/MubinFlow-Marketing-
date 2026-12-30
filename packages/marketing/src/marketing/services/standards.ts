// The standards block as the flow builds it (LEDGER 4oi): the contract's
// one block for a kind of piece. Makers, reviewers and the judges' tasks
// all take the block from here, so a drift between them is a failing
// test, never a habit.
import {
  marketingKnowledgeOf, type MarketingFloorPieceKind,
} from "@payroll/contract";

/** The block for a kind of piece. */
export function marketingStandardsFor(kind: MarketingFloorPieceKind,
  blind = false): string {
  return marketingKnowledgeOf(kind, blind ? "judge" : "maker", { blind })
    .standards;
}

/** Why a prompt does not carry the standards of its kind: [] when the
 * block stands in it whole. */
export function marketingStandardsProblems(prompt: string,
  kind: MarketingFloorPieceKind, blind = false): string[] {
  return prompt.includes(marketingStandardsFor(kind, blind))
    ? []
    : [`the prompt does not carry the standards block of ${kind}`];
}
