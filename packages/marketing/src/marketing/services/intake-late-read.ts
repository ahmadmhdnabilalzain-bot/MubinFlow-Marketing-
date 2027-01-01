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
import { marketingChatSilent } from "./chat-silence";
import type { MarketingStore } from "../ports";

type State = MarketingIntakeChatState;

/** A reading the reader failed, counted on the chat's silences `had`: the
 * team's row at the third, at once where a person must act. */
export async function marketingReadFailed(store: MarketingStore, st: State,
  had: number | undefined, e: unknown, at: string, next: string) {
  const s = await marketingChatSilent(store, st.client,
    `intake/${st.service}`, had, e, at, next);
  return s.silences;
}

/** The licence line the sector needs, while no verdict stands on it. */
function waited(st: State): string | undefined {
  return marketingVerdictStands(st) ? undefined
    : Object.keys(st.floor).find((field) => {
      const q = marketingIntakeLine(st.service, field);
      return q && marketingLicenceNeeded(q, st.sector);
    });
}

export async function marketingLateRead(reviewer: MarketingIntakeReviewer,
  st: State, input: () => MarketingIntakeReviewerInput,
  unanswered: (e: unknown) => Promise<number | undefined>):
  Promise<State> {
  const field = waited(st);
  if (!field) return st;
  const lines = marketingReadLines(st).filter((l) => l.field === field);
  let silences: number | undefined;
  const v = await reviewer({ ...input(), record: marketingRecordOf(st),
    lines }).catch(async (e) => {
    silences = await unanswered(e);
    return undefined;
  });
  // a silent reader decides nothing: the door stays shut as it is
  if (!v) return silences ? { ...st, silences } : st;
  const said = v?.lines?.find((l) => l.field === field);
  if (!said || said.whole && said.proven === "yes") return st;
  const next = marketingUnproven(st, field,
    String(marketingIntakeLine(st.service, field)!.what));
  const { [field]: _l, ...floor } = next.floor;
  return { ...next, floor };
}
