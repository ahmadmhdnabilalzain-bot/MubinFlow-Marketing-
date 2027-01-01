// A needed licence no reader has read by the next message is read then,
// so its row never waits for the seat to call the brief ready. It can
// only shut: a yes is recorded by the full verdict alone.
import type { MarketingIntakeChatState } from "@payroll/contract";
import { marketingReadLines, marketingReadMark } from "./intake-chat-read";
import type { MarketingIntakeReviewer, MarketingIntakeReviewerInput }
  from "./intake-chat-types";
import { marketingIntakeLine } from "./intake-lines";
import { marketingLicenceNeeded, marketingUnproven } from "./intake-prove";
import { marketingRecordOf, marketingVerdictStands }
  from "./intake-verdict";

type State = MarketingIntakeChatState;

/** The licence line the sector needs, where what is in it came from the
 * message before this one and no verdict has read it. */
function waited(st: State): string | undefined {
  const theirs = st.turns.flatMap((t, n) => t.from === "client"
    && !t.text.startsWith("[the ") ? [n] : []);
  return marketingVerdictStands(st) ? undefined
    : Object.entries(st.floor).find(([field, at]) => {
      const q = marketingIntakeLine(st.service, field);
      return q && marketingLicenceNeeded(q, st.sector)
        && !st.review?.whole?.includes(marketingReadMark(st, field))
        && at.said?.split(",").map(Number).includes(theirs.at(-2)!);
    })?.[0];
}

export async function marketingLateRead(reviewer: MarketingIntakeReviewer,
  st: State, input: () => MarketingIntakeReviewerInput): Promise<State> {
  const field = waited(st);
  if (!field) return st;
  const lines = marketingReadLines(st).filter((l) => l.field === field);
  const v = await reviewer({ ...input(), record: marketingRecordOf(st),
    lines }).catch(() => undefined);
  const said = v?.lines?.find((l) => l.field === field);
  // a silent reader decides nothing: the door stays shut as it is
  if (!said || said.whole && said.proven === "yes") return st;
  const next = marketingUnproven(st, field,
    String(marketingIntakeLine(st.service, field)!.what));
  const { [field]: _l, ...floor } = next.floor;
  return { ...next, floor };
}
