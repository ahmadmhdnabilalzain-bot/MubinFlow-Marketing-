// The standards block as the flow builds it (LEDGER 4oi): the contract's
// one block, with the floor guidelines every piece is marked on (the
// general set; a sector's own marks stay in the judge's own question).
// Makers, reviewers and the judges' tasks all take the block from here,
// so a drift between them is a failing test, never a habit.
import {
  marketingKnowledgeOf, type MarketingFloorPieceKind,
} from "@payroll/contract";
import {
  marketingLoadFloorGuidelines, marketingSelectFloorGuidelines,
} from "./floor-guide-write";
import { repoRoot } from "../memory/repo-root";

/** The block for a kind of piece, from the written guidelines. Throws
 * when they are missing or stale: nothing stands in for them. */
export function marketingStandardsFor(kind: MarketingFloorPieceKind,
  root: string = repoRoot(), blind = false, sector?: string): string {
  const g = marketingLoadFloorGuidelines(root);
  const set = sector === undefined ? g.general
    : marketingSelectFloorGuidelines(g, sector).guidelines;
  return marketingKnowledgeOf(kind, blind ? "judge" : "maker", { blind,
    guidelines: set.map((x) => ({ id: x.id, sentence: x.sentence })) })
    .standards;
}

/** Why a prompt does not carry the standards of its kind: [] when the
 * block stands in it whole. */
export function marketingStandardsProblems(prompt: string,
  kind: MarketingFloorPieceKind, root: string = repoRoot(),
  blind = false, sector?: string): string[] {
  return prompt.includes(marketingStandardsFor(kind, root, blind, sector))
    ? []
    : [`the prompt does not carry the standards block of ${kind}`];
}
