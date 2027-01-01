// A confirmed chat with no verdict over all that stands now: one press of
// Approve reads the whole of it again, and a yes on everything keeps the
// yes they gave. Nothing is asked twice. A reader that fails is counted
// on the chat's silences, and the next one it answers closes the row.
import type { MarketingIntakeChatState } from "@payroll/contract";
import { marketingReadApply, marketingReadLines } from "./intake-chat-read";
import type { MarketingIntakeChatDeps } from "./intake-chat-types";
import { marketingWithoutRemoved } from "./intake-chat-profile";
import { reviewInput } from "./intake-chat-turn";
import { marketingReadFailed } from "./intake-late-read";
import { marketingChatHeard } from "./chat-silence";
import { marketingProofPictures } from "./intake-prove";
import { marketingRecordOf, marketingStandingPrint,
  marketingVerdictStands } from "./intake-verdict";

type State = MarketingIntakeChatState;

export const marketingOwedOnce = (st: State) => st.status !== "open"
  && st.confirmedAt !== undefined
  && (!marketingVerdictStands(st) || marketingReadLines(st).length > 0);

const NEXT = "The client is asked to press Approve again; their yes is "
  + "not recorded yet.";

/** The record with the verdict kept, or why there is none: `unread` is the
 * chat's silences after a reader that failed. */
export async function marketingRecheck(d: MarketingIntakeChatDeps,
  st: State, at: string): Promise<State | { unread: number } | "short"> {
  // the lines the closing read would ask: legal ones, and any changed
  const kept = await marketingWithoutRemoved(d.profile, st);
  const lines = await marketingProofPictures(d.ports.files, kept,
    marketingReadLines(st));
  const failed = async (e: unknown) => ({ unread:
    await marketingReadFailed(d.ports.store, st, st.silences, e, at, NEXT) });
  const v = await d.reviewer({ ...reviewInput(kept),
    record: marketingRecordOf(st), lines }).catch(failed);
  if ("unread" in v) return v;
  const read = marketingReadApply(st, v.lines);
  if ("error" in read) return failed(new Error(read.error));
  await marketingChatHeard(d.ports.store, st.client,
    `intake/${st.service}`, st.silences, at);
  if (!v.enough || read.short.length > 0) return "short";
  const { silences: _s, ...told } = read.state;
  return { ...told, review: { ...st.review!, at, whole: read.whole,
    print: marketingStandingPrint(told) } };
}
