// The close of a social order (LEDGER 4rm). The scheduler's close and
// the job's own save both write the order's record, so a close kept
// only in that record could be lost to a save made at the end of a
// tick. The close is also its own once-only record, written by no one
// else, so it can never be written over: every reader asks it first.
import type { ServiceRecords } from "./records";
import type { SocialRecord } from "./social-order-types";

export const SOCIAL_ORDER = "social-order";
const CLOSED = "social-order-closed";

/** Records that can say no to a second write of one key. */
type Once = ServiceRecords & { putIfAbsent?(collection: string,
  key: string, value: unknown): Promise<boolean> };

const keyOf = (client: string, order: string) => `${client}/${order}`;

/** Whether the order was closed, by its own record of the close. */
export async function isSocialClosed(r: ServiceRecords, client: string,
  order: string): Promise<boolean> {
  return await r.get(CLOSED, keyOf(client, order)) !== undefined;
}

/** Closes the order: the once-only mark first, then the flag on the
 * order's record, for the readers that look there. */
export async function closeSocialOrder(r: Once, client: string,
  order: string, at: string): Promise<void> {
  const key = keyOf(client, order);
  const mark = { client, order, at };
  if (r.putIfAbsent) await r.putIfAbsent(CLOSED, key, mark);
  else if (await r.get(CLOSED, key) === undefined) {
    await r.put(CLOSED, key, mark);
  }
  const rec = await r.get<SocialRecord>(SOCIAL_ORDER, key);
  await r.put(SOCIAL_ORDER, key, { ...(rec ?? { step: "closed",
    since: at, pieces: [] }), closed: true });
}
