// A permit asked for and never answered is counted by the turns alone,
// no meaning judged: two answers on with nothing recorded, it is unclear
// and our team's, and it holds nothing (4gk).
import type { MarketingIntakeChatState } from "@payroll/contract";
import { marketingLinesMissing } from "./intake-lines";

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

/** Asked in no marked way, but the one thing left: counted from here.
 * A must with its answer in hand waits only on the closing read, which
 * waits on this line: it does not hold the count. */
const onlyPermit = (st: State) => {
  const owed = [...marketingLinesMissing(st),
    ...Object.entries(st.musts ?? {})
      .filter(([line, m]) => !m.closed && st.floor[line] === undefined)
      .map(([line]) => line)];
  return st.turns.some((t) => t.from === "client") && owed.length > 0
    && owed.every((line) => line === "permits");
};

export function marketingPermitCounted(was: State): State {
  const st = was.permitAsked === undefined && onlyPermit(was)
    ? { ...was, permitAsked: was.turns.length } : was;
  if (st.permitAsked === undefined || st.permitUnclear
    || st.floor["permits"] !== undefined) return st;
  const runs = answers(st, st.permitAsked);
  return runs.length < 2 ? st
    : { ...st, permitUnclear: { said: runs.flat().join(","), team: true } };
}
