// What the talks of the floor-guidelines step may cost (LEDGER 4mq: the
// cost is shown before it is spent): a ruling, both seats' confirmations
// of it, and the check of a guideline the writer dropped.
import {
  MARKETING_FLOOR_ROUNDS_BACK_MAX, MARKETING_TALK_ROUNDS,
} from "@payroll/contract";
import {
  floorAnswerLimit, floorExpectOut, MARKETING_FLOOR_LIMITS,
  marketingFloorCheckerCallUsd,
} from "./floor-guide-limits";

/** One talk as the ruler is shown it: the guideline and its turns. */
const CASE_CHARS = 3_500;
/** One talk's line in a confirmation or in the check of a drop. */
const LINE_CHARS = 700;

export function floorTalkCalls(): { rounds: number;
  /** The ceilings of the ruler's and the checker's calls, USD. */
  claudeUsd: number[];
  /** The writer's confirmations of the rulings. */
  writer: { inTokens: number; limit: number }[] } {
  // a talk goes up on its third refusal after the first, or in the last
  // round: rounds 3 and 4 of 0 to 4
  const rounds = Math.max(1, MARKETING_FLOOR_ROUNDS_BACK_MAX
    - MARKETING_TALK_ROUNDS + 1);
  const talks = MARKETING_FLOOR_LIMITS.patchMax;
  const rule = marketingFloorCheckerCallUsd(talks * CASE_CHARS);
  const line = marketingFloorCheckerCallUsd(talks * LINE_CHARS);
  return { rounds,
    claudeUsd: [...Array<number[]>(rounds).fill([rule, line]).flat(),
      ...Array<number>(MARKETING_FLOOR_ROUNDS_BACK_MAX).fill(line)],
    writer: Array<{ inTokens: number; limit: number }>(rounds).fill({
      inTokens: Math.ceil(talks * LINE_CHARS / 4),
      limit: floorAnswerLimit(floorExpectOut(0)) }) };
}
