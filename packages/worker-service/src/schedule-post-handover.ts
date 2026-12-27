// No try is left: the client is asked to post the piece themselves and
// is sent to the page with its files and caption.
import { tell, type Run } from "./schedule-core";
import * as say from "./schedule-order-texts";
import { postOf } from "./schedule-post-words";

export async function handOver(r: Run, id: string): Promise<void> {
  const page = (await r.p.content(r.client, r.order))
    .find((c) => c.id === id)?.page;
  await tell(r, `yourself/${id}`, say.postYourself(postOf(r.s, id)), page);
}
