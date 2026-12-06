// The proposal's client-given fields, from what the client wrote and
// stated. A field with nothing behind it is "not set": the sorted
// statements are used as written, joined, never rephrased or filled in.
import {
  MARKETING_NOT_SET, type MarketingSortedStatement,
} from "@payroll/contract";

type NotSet = { notSet: typeof MARKETING_NOT_SET };
const NOT_SET: NotSet = { notSet: MARKETING_NOT_SET };

function joined(st: readonly MarketingSortedStatement[], max: number):
  string | NotSet {
  const text = st.map((s) => s.text).join(" ").trim();
  return text === "" ? NOT_SET : text.slice(0, max).trim();
}

/** What the strategist may write into the proposal for the client's
 * own fields, and the claims still needing proof. A held statement is
 * never used as a goal or a constraint. */
export function marketingProposalGiven(
  sorted: readonly MarketingSortedStatement[] | undefined,
): { goal: string | NotSet; constraints: string | NotSet;
  needsProof: string[] } {
  const usable = (sorted ?? []).filter((s) => !s.held);
  return {
    goal: joined(usable.filter((s) => s.kind === "wish"), 500),
    constraints: joined(usable.filter((s) => s.kind === "limit"), 400),
    needsProof: (sorted ?? []).filter((s) => s.kind === "claim")
      .map((s) => s.text),
  };
}
