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

/** Rows not yet filed. Held by this process: the message itself is
 * already in the talk. */
const owed = new Map<string, { client: string; id: string;
  words: string; at: string }>();

async function file(w: { client: string; id: string; words: string;
  at: string }) {
  const { records, ports } = await kit();
  if (!records) throw new Error("no records");
  const node = await loadServer<typeof Node>("stop-request-node.ts");
  await node.fileStop(records, ports, { ...w, seat: TOLD });
}

/** `id` names the message, so a second send of it is the same row. A
 * row that cannot be filed is logged and tried again on this client's
 * next message; the message and its turn go on. */
export async function passStop(client: string, id: string, words: string,
  now: () => string = () => new Date().toISOString()): Promise<void> {
  if (asksToStop(words)) {
    owed.set(`${client}/${id}`, { client, id, words, at: now() });
  }
  for (const [key, w] of owed) {
    if (w.client !== client) continue;
    try {
      await file(w);
      owed.delete(key);
    } catch (e) {
      console.error(`stop request ${w.id} of ${client} not filed: ${
        String(e)}`);
    }
  }
}
