// How many of the open questions the client can answer on the web: the
// brief's are answered in the intake chat, so none once it takes no
// reply.
import { threadOf } from "./data/mine-thread";
import { openQuestionFor } from "./open-question";
import type { Seat } from "./seat";

export async function answerable(seat: Seat & { client: string },
  open: number): Promise<number> {
  if (open <= 0) return 0;
  try {
    const t = await threadOf(seat, seat.client);
    // after sign-off the thread still takes them, one at a time
    if (!t.ok || t.value.reply?.chat === "intake") return open;
    return await openQuestionFor(seat, seat.client) ? open : 0;
  } catch (e) {
    // not knowing is no reason to hide a question
    console.error("the chat could not be read", e);
    return open;
  }
}
