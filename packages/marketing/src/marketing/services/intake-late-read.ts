// A needed licence no verdict over all has covered is read at the end of
// every turn, so its row never waits for the seat to call the brief
// ready. It can only shut: a yes is recorded by the full verdict alone.
import type { MarketingIntakeChatState } from "@payroll/contract";
import { marketingReadLines } from "./intake-chat-read";
import type { MarketingIntakeReviewer, MarketingIntakeReviewerInput }
  from "./intake-chat-types";
import { marketingIntakeLine } from "./intake-lines";
import { marketingLicenceNeeded, marketingUnproven } from "./intake-prove";
import { marketingRecordOf, marketingVerdictStands }
  from "./intake-verdict";

type State = MarketingIntakeChatState;

/** The licence line the sector needs, while no verdict stands on it. */
function waited(st: State): string | undefined {
  return marketingVerdictStands(st) ? undefined
    : Object.keys(st.floor).find((field) => {
      const q = marketingIntakeLine(st.service, field);
      return q && marketingLicenceNeeded(q, st.sector);
    });
}

export async function marketingLateRead(reviewer: MarketingIntakeReviewer,
  st: State, input: () => MarketingIntakeReviewerInput): Promise<State> {
  const field = waited(st);
  if (!field) return st;
  const lines = marketingReadLines(st).filter((l) => l.field === field);
  const v = await reviewer({ ...input(), record: marketingRecordOf(st),
    late: true, lines }).catch(() => undefined);
  const said = v?.lines?.find((l) => l.field === field);
  // a silent reader decides nothing: the door stays shut as it is
  if (!said || said.whole && said.proven === "yes") return st;
  const next = marketingUnproven(st, field,
    String(marketingIntakeLine(st.service, field)!.what));
  const { [field]: _l, ...floor } = next.floor;
  return { ...next, floor };
}
