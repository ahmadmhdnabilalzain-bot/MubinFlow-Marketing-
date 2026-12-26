// One reply for one set of client messages: the write that stores an
// agent's turn asks this first.
import type { MarketingIntakeChatState } from "@payroll/contract";

type State = MarketingIntakeChatState;

/** The record as it is stored: a new reply to messages the record has
 * already answered is passed over, whichever road it came by. */
export function marketingStoredOnce(st: State, base: State | null): State {
  const key = (t: State["turns"][number]) =>
    t.answers && [...t.answers].sort().join("+");
  const had = new Set((base?.turns ?? []).map(key));
  const from = base?.turns.length ?? 0;
  return { ...st, turns: st.turns.filter((t, i) =>
    i < from || !t.answers || !had.has(key(t))) };
}
