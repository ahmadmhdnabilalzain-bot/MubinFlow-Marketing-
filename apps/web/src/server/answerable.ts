// How many of the open questions the client can answer on the web: the
// brief's are answered in the intake chat, so none once it takes no
// reply; an agent's own question is always answered on the thread.
import { marketingAsks } from "@payroll/marketing/marketing";
import { threadOf } from "./data/mine-thread";
import { kit } from "./host";
import { openQuestionFor } from "./open-question";
import type { Seat } from "./seat";

async function asked(client: string): Promise<number> {
  try {
    const l = await marketingAsks((await kit()).ports.store, client);
    return l.filter((a) => a.to === "client").length;
  } catch (e) {
    console.error("the questions could not be read", e);
    return 0;
  }
}

async function briefs(seat: Seat & { client: string }, open: number):
  Promise<number> {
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

export async function answerable(seat: Seat & { client: string },
  open: number): Promise<number> {
  const own = await asked(seat.client);
  return (open > 0 ? await briefs(seat, open) : 0) + own;
}
