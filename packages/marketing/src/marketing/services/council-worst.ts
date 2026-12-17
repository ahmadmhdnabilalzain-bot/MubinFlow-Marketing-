// The most a council run can cost (LEDGER 4mq): every seat asked in
// every round, both refill rounds in full, every ask repaired once, the
// judge's three rounds and the bench. The job's cap must cover this
// before a paid run starts, so a fault never stops the run for cost.
import {
  MARKETING_COUNCIL_REFILLS_MAX, type MarketingCouncilInput,
} from "@payroll/contract";
import { judgeOf } from "./council-distinct";
import type { MarketingCouncilMember } from "./council-types";

/** The judge's rounds (council-run's DISTINCT_ROUNDS). */
const JUDGE_ROUNDS = 3;

export type MarketingCouncilWorst = { usd: number;
  seats: { id: string; asks: number; usd: number }[];
  /** Seats that say nothing of their worst case. */
  unknown: string[] };

/** Asks one seat can be made: brainstorm, draft, review and bench; a
 * refill draft and a refill review in each refill round; the judge's
 * rounds on the judge's seat. Every ask once more for a repair. */
export function askCount(judge: boolean): number {
  const plain = 4 + 2 * MARKETING_COUNCIL_REFILLS_MAX;
  return 2 * (plain + (judge ? JUDGE_ROUNDS : 0));
}

/** The worst case of a run of `members` on `input`, in USD. A prompt is
 * at most the input's size in characters, as the packet leads it. */
export function councilWorstCase(input: MarketingCouncilInput,
  members: readonly MarketingCouncilMember[], judge?: string):
  MarketingCouncilWorst {
  const chars = JSON.stringify(input).length + 20_000;
  const who = judgeOf([...members], judge)?.id;
  const unknown: string[] = [];
  const seats = members.map((m) => {
    const asks = askCount(m.id === who);
    const one = m.worstCallUsd?.(chars);
    if (one === undefined) unknown.push(m.id);
    return { id: m.id, asks, usd: asks * (one ?? 0) };
  });
  return { usd: seats.reduce((a, s) => a + s.usd, 0), seats, unknown };
}
