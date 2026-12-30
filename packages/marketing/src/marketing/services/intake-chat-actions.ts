// The visitor's actions as the chat agent files them, never cut out of a
// sentence afterwards. The answer on the line is for people to read.
import {
  MarketingVisitorActions, type MarketingIntakeChatState,
} from "@payroll/contract";

/** The turn's pairs, else those on file while the answer they were filed
 * from stands. A list that is not whole is not kept. */
export function marketingActionsKept(before: MarketingIntakeChatState,
  now: MarketingIntakeChatState, said: unknown): MarketingIntakeChatState {
  const { actions, ...rest } = now;
  const got = MarketingVisitorActions.safeParse(said);
  if (got.success) return { ...rest, actions: got.data };
  return actions !== undefined
    && before.floor["action"]?.value === now.floor["action"]?.value
    ? now : rest;
}

/** What the agent is told while the pairs are not on file. */
export function marketingActionsFault(st: MarketingIntakeChatState):
string | undefined {
  if (st.service !== "website" || !st.floor["action"] || st.actions) {
    return undefined;
  }
  return "file `actions`: each thing a visitor should do, the most "
    + "important first, with where it leads; ask again for any you cannot "
    + "tell apart or that has no target";
}
