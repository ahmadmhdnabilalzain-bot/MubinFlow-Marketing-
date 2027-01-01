// A permit asked for and never answered is counted by the turns alone,
// no meaning judged: two answers on from a marked asking with nothing
// recorded, it is unclear and our team's, and it holds nothing (4gk).
// One left as the last thing and not asked is asked by the app.
import type { MarketingIntakeChatState } from "@payroll/contract";
import { marketingIntakeLine, marketingLinesMissing }
  from "./intake-lines";
import { marketingIntakeText } from "./intake-chat-sets";
import { marketingWatchLang } from "./intake-watch-lang";

type State = MarketingIntakeChatState;
type Asking = { asking?: string[] | undefined };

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

/** The permit is the one thing left and this turn does not mark it
 * asked. A must with its answer in hand waits only on the closing read,
 * which waits on this line: it is not another thing left. */
export function marketingPermitUnasked(st: State, t: Asking): boolean {
  const owed = [...marketingLinesMissing(st),
    ...Object.entries(st.musts ?? {})
      .filter(([line, m]) => !m.closed && st.floor[line] === undefined)
      .map(([line]) => line)];
  return !t.asking?.includes("permits")
    && st.floor["permits"] === undefined
    && st.turns.some((x) => x.from === "client") && owed.length > 0
    && owed.every((line) => line === "permits");
}

/** What goes back to the seat, once. */
export const MARKETING_PERMIT_BACK = "the permit is the one thing left "
  + "and this reply does not ask it: ask them the permit question now "
  + 'and mark it with `asking: ["permits"]`';

/** The app's own asking: the line's question on file, in the chat's
 * language where we hold it. */
export function marketingPermitAsk(st: State) {
  const q = marketingIntakeLine(st.service, "permits")!;
  const filed = marketingWatchLang(st) === "ar" ? q.ar : q.en;
  return { say: marketingIntakeText([filed ?? q.en ?? []].flat())
    || `still needed before you pay: ${[q.what].flat().join(" ")}`,
  asking: ["permits"] };
}

/** Where the permit was first asked in a reply the client was sent. */
export const marketingPermitMarked = (st: State, t: Asking) =>
  t.asking?.includes("permits") && st.floor["permits"] === undefined
    && st.permitAsked === undefined ? { permitAsked: st.turns.length } : {};

export function marketingPermitCounted(st: State): State {
  if (st.permitAsked === undefined || st.permitUnclear
    || st.floor["permits"] !== undefined) return st;
  const runs = answers(st, st.permitAsked);
  return runs.length < 2 ? st
    : { ...st, permitUnclear: { said: runs.flat().join(","), team: true } };
}
