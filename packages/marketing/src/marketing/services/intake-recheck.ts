// A confirmed chat with no verdict over all that stands now: one press of
// Approve reads the whole of it again, and a yes on everything keeps the
// yes they gave. Nothing is asked twice.
import type { MarketingIntakeChatState } from "@payroll/contract";
import { marketingReadApply, marketingReadLines } from "./intake-chat-read";
import type { MarketingIntakeChatDeps } from "./intake-chat-types";
import { marketingWithoutRemoved } from "./intake-chat-profile";
import { reviewInput } from "./intake-chat-turn";
import { marketingReadFailed } from "./intake-late-read";
import { marketingProofPictures } from "./intake-prove";
import { marketingRecordOf, marketingStandingPrint,
  marketingVerdictStands } from "./intake-verdict";

type State = MarketingIntakeChatState;

export const marketingOwedOnce = (st: State) => st.status !== "open"
  && st.confirmedAt !== undefined
  && (!marketingVerdictStands(st) || marketingReadLines(st).length > 0);

/** The record with the verdict kept, or why there is none. */
export async function marketingRecheck(d: MarketingIntakeChatDeps,
  st: State, at: string): Promise<State | "silent" | "short"> {
  // the lines the closing read would ask: legal ones, and any changed
  const kept = await marketingWithoutRemoved(d.profile, st);
  const lines = await marketingProofPictures(d.ports.files, kept,
    marketingReadLines(st));
  const unanswered = marketingReadFailed(d.ports.store, st,
    async () => at);
  const v = await d.reviewer({ ...reviewInput(kept),
    record: marketingRecordOf(st), lines }).catch(unanswered);
  if (!v) return "silent";
  const read = marketingReadApply(st, v.lines);
  if ("error" in read) return "silent";
  if (!v.enough || read.short.length > 0) return "short";
  return { ...read.state, review: { ...st.review!, at, whole: read.whole,
    print: marketingStandingPrint(read.state) } };
}
