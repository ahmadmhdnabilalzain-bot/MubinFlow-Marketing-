// A team ruling belongs to the words and value it was given on (5dq).
// Any later words of the client on its line end it: the line, its must,
// the closing read and the team's row then apply as if new.
import type { MarketingIntakeChatState } from "@payroll/contract";

type State = MarketingIntakeChatState;

/** Whether a ruling still holds what is on its line. */
export function marketingRulingStands(st: Pick<State, "floor" | "musts">,
  field: string): boolean {
  const ruling = st.musts?.[field]?.ruling;
  const at = st.floor[field];
  return ruling !== undefined && at !== undefined
    && at.value === ruling.value && at.said === ruling.said;
}

/** The chat as a turn's answers find it: a line given again from other
 * messages than the ruling's is a line with nothing on it. */
export function marketingRulingsEnded(st: State,
  given: readonly { field: string; said: string }[]): State {
  const over = given.filter((g) => {
    const ruling = st.musts?.[g.field]?.ruling;
    return ruling !== undefined && ruling.said !== g.said;
  }).map((g) => g.field);
  if (over.length === 0) return st;
  const floor = { ...st.floor };
  const musts = { ...st.musts };
  for (const field of over) {
    delete floor[field];
    const { ruling: _r, closed: _c, ...was } = musts[field]!;
    musts[field] = { ...was, opening: (was.opening ?? 0) + 1 };
  }
  return { ...st, floor, musts };
}
