// A permit asked for and never answered is counted by the turns alone,
// no meaning judged: two answers on with nothing recorded, it is unclear
// and our team's, and it holds nothing (4gk).
import type { MarketingIntakeChatState } from "@payroll/contract";

type State = MarketingIntakeChatState;

/** The client's answers since the turn that asked, by message. */
function answers(st: State, from: number): number[][] {
  const runs: number[][] = [];
  let ours = true;
  st.turns.forEach((t, n) => {
    if (n < from) return;
    if (t.from !== "client") ours = true;
    else if (!t.text.startsWith("[")) {
      if (ours) runs.push([]);
      runs.at(-1)!.push(n);
      ours = false;
    }
  });
  return runs;
}

export function marketingPermitCounted(st: State): State {
  if (st.permitAsked === undefined || st.permitUnclear
    || st.floor["permits"] !== undefined) return st;
  const runs = answers(st, st.permitAsked);
  return runs.length < 2 ? st
    : { ...st, permitUnclear: { said: runs.flat().join(","), team: true } };
}
