// What the client wrote could not be read: that is never "they wrote
// nothing". The work waits on one row, which closes by itself once read.
import type { MarketingStore, MarketingStoreOps } from "../ports";
import { marketingClientRow } from "./consent-row";
import { marketingHeldOver } from "./talks-held";

export const MARKETING_WORDS_UNREAD =
  "the client's words could not be read: it waits";

/** Files (`read` false) or closes the row of the work `id`; false where
 * the store took neither. */
export async function marketingWordsRead(tx: MarketingStoreOps,
  client: string, id: string, read: boolean, at: string): Promise<boolean> {
  const subject = `unread ${id}`;
  if (read) {
    return marketingHeldOver(tx, client, subject,
      "their words were read", at);
  }
  return marketingClientRow(tx as MarketingStore, client, subject,
    `Work ${id} is held: ${MARKETING_WORDS_UNREAD}.`, at);
}
