// A client who asks to stop, in any chat: their words go, whole, to the
// account manager as one row on the team's queue, and the client is told
// the message arrived. Nothing is cancelled, refunded or stopped here.
import { kit } from "./host";
import { loadServer } from "./load";
import type * as Node from "./stop-request-node";
import { STOP_WORDS } from "./stop-words";

/** Who is told. */
export const TOLD = "account-manager";

export const asksToStop = (words: string): boolean =>
  STOP_WORDS.some((w) => w.test(words));

/** A row for each message that asks to stop and has none: `id` names
 * the message, so it is one row however often the talk is read. One that
 * cannot be filed is logged and tried when the next turn starts; the
 * message and its turn go on. */
export async function passStops(client: string,
  said: readonly { id: string; text: string;
    /** Every message a turn of the record holds. */
    ids?: readonly string[] | undefined }[],
  now: () => string = () => new Date().toISOString()): Promise<void> {
  for (const m of said.filter((x) => asksToStop(x.text))) {
    try {
      const { records, ports } = await kit();
      if (!records) throw new Error("no records");
      const node = await loadServer<typeof Node>("stop-request-node.ts");
      await node.fileStop(records, ports,
        { client, id: m.id,
        ids: m.ids, words: m.text, seat: TOLD, at: now() });
    } catch (e) {
      console.error(`stop request ${m.id} of ${client} not filed: ${
        String(e)}`);
    }
  }
}
