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

/** `id` names the message, so a second send of it is the same row. */
export async function passStop(client: string, id: string, words: string,
  now: () => string = () => new Date().toISOString()): Promise<void> {
  if (!asksToStop(words)) return;
  const { records, ports } = await kit();
  if (!records) throw new Error("no records: the stop request is not kept");
  const node = await loadServer<typeof Node>("stop-request-node.ts");
  await node.fileStop(records, ports,
    { client, id, words, seat: TOLD, at: now() });
}
