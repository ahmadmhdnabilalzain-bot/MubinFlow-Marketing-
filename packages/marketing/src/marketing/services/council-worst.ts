// The most a council run can cost (LEDGER 4mq), so the job's cap can be
// shown to cover it before a paid run starts. Every planned ask is held
// at its seat's measured ceiling for its phase. On top of that each seat
// can absorb two slips of its own (a 5xx retry, a second repair turn or a
// failed ask counts one; its third holds the run), so two extra asks a
// seat at its largest ceiling. A seat's first repair turn in a phase is
// free of the budget, so each phase of a seat is also held at one more.
import {
  MARKETING_COUNCIL_FAILURES_MAX, MARKETING_COUNCIL_REFILLS_MAX,
  MARKETING_TALK_ROUNDS,
  type MarketingCouncilInput, type MarketingCouncilPhase,
} from "@payroll/contract";
import { judgeOf } from "./council-distinct";
import { brandProblem } from "./council-preflight";
import { packet } from "./council-prompts";
import type { MarketingCouncilMember } from "./council-types";

/** The judge's rounds (council-run's DISTINCT_ROUNDS). */
const JUDGE_ROUNDS = 3;
/** And the managing director's one call after them. */
const DECIDE_CALLS = 1;

/** What a prompt of each phase holds beside the packet, in characters:
 * the measured input growth of a phase over the brainstorm (16 505 less
 * 13 816 tokens for the draft; 16 527 less 11 555 for the review, from
 * lab/lead-family-council3 and lab/w-gemini-cache/runs/invented) times
 * 4 characters a token times 1.5. The judge and the bench carry no
 * packet: 1 358 and 969 tokens measured, times 4, times 1.5. */
export const PROMPT_EXTRA = { brainstorm: 0, draft: 16_000,
  review: 30_000 } as const;
export const PROMPT_ALONE = { distinct: 8_200, bench: 8_200,
  confirm: 8_200 } as const;

export type MarketingCouncilWorst = { usd: number;
  /** What each seat can be asked, at its ceilings (and a repair of each
   * phase), and the cost. */
  seats: { id: string; asks: Record<string, number>; usd: number }[];
  /** The two extra asks the failure budget allows, at the largest. */
  slips: { asks: number; usd: number };
  /** Of the total: the refill rounds, which a clean run never needs. */
  refills: number;
  /** Seats that say nothing of their worst case. */
  unknown: string[] };

/** The most confirmation asks of the ruling: a seat's three turns and
 * its confirmation of the ruling; for the chair, against each other
 * seat, two answers, the ruling and its own confirmation. */
const SEAT_CONFIRMS = MARKETING_TALK_ROUNDS + 1;
const CHAIR_CONFIRMS = MARKETING_TALK_ROUNDS + 1;

/** How many asks of each phase a seat can be made: one each of
 * brainstorm, draft, review and bench; a refill draft and a refill
 * review in each refill round; the judge's rounds on the judge seat,
 * who also chairs the confirmations. */
export function plannedAsks(judge: boolean, seats = 3):
  Record<string, number> {
  const refills = MARKETING_COUNCIL_REFILLS_MAX;
  return { brainstorm: 1, draft: 1 + refills, review: 1 + refills,
    ...(judge ? { distinct: JUDGE_ROUNDS + DECIDE_CALLS } : {}), bench: 1,
    confirm: judge ? CHAIR_CONFIRMS * (seats - 1) : SEAT_CONFIRMS };
}

/** The characters of the prompt of `phase` for this order. */
function promptChars(input: MarketingCouncilInput, base: number,
  phase: string): number {
  if (phase in PROMPT_ALONE) {
    return PROMPT_ALONE[phase as keyof typeof PROMPT_ALONE];
  }
  return base + PROMPT_EXTRA[phase as keyof typeof PROMPT_EXTRA];
}

/** The packet's length: the order's own words as a seat is sent them
 * (the brand being unreadable, the order's size instead). */
function packetChars(input: MarketingCouncilInput): number {
  if (brandProblem(input) !== undefined) return JSON.stringify(input).length;
  const j = input.logoJob;
  const kept = { logo: j?.file ?? "logo", colours: j?.colours ?? ["000000"] };
  return packet(input, kept as never, false).length;
}

/** The worst case of a run of `members` on `input`, in USD. */
export function councilWorstCase(input: MarketingCouncilInput,
  members: readonly MarketingCouncilMember[], judge?: string):
  MarketingCouncilWorst {
  const base = packetChars(input);
  const who = judgeOf([...members], judge)?.id;
  const unknown: string[] = [];
  let slipUsd = 0;
  let refills = 0;
  const seats = members.map((m) => {
    const asks = plannedAsks(m.id === who, members.length);
    let usd = 0;
    let largest = 0;
    for (const [phase, n] of Object.entries(asks)) {
      // a confirmation is asked as a review, on its own short prompt
      const one = m.worstAskUsd?.((phase === "confirm" ? "review"
        : phase) as MarketingCouncilPhase,
      promptChars(input, base, phase));
      if (one === undefined && !unknown.includes(m.id)) unknown.push(m.id);
      // every ask of a confirmation is priced; no extra repair beside
      usd += (phase === "confirm" ? n : n + 1) * (one ?? 0);
      if (phase === "draft" || phase === "review") {
        refills += MARKETING_COUNCIL_REFILLS_MAX * (one ?? 0);
      }
      largest = Math.max(largest, one ?? 0);
    }
    slipUsd += MARKETING_COUNCIL_FAILURES_MAX * largest;
    return { id: m.id, asks, usd };
  });
  const slips = { asks: MARKETING_COUNCIL_FAILURES_MAX * members.length,
    usd: slipUsd };
  return { usd: seats.reduce((a, s) => a + s.usd, 0) + slips.usd, seats,
    slips, refills, unknown };
}
