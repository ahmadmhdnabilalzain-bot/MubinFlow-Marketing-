// How many of the open questions the client can answer on the web: they
// are answered in the intake chat, so none once it takes no reply.
import { threadOf } from "./data/mine-thread";
import type { Seat } from "./seat";

export async function answerable(seat: Seat & { client: string },
  open: number): Promise<number> {
  try {
    const t = await threadOf(seat, seat.client);
    return t.ok && t.value.reply?.chat !== "intake" ? 0 : open;
  } catch (e) {
    // not knowing is no reason to hide a question
    console.error("the chat could not be read", e);
    return open;
  }
}
