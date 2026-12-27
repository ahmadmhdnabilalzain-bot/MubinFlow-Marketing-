// A client's request no maker takes up by itself goes to the account
// manager, once, with the client's words quoted as theirs.
import {
  marketingClientRow, marketingClientQuote, MARKETING_ROW_ROOM,
} from "./consent-row";
import type { MarketingStore, MarketingStoreOps } from "../ports";

/** `told` is what the client was told. Past what a row holds, their
 * words are pointed to, never cut. */
export async function marketingSentBackRow(store: MarketingStoreOps,
  client: string, subject: string, what: string, words: string,
  at: string, told = "", again = false): Promise<void> {
  const head = `${what} Nothing makes it by itself: take it up.`;
  const after = told ? ` We told them: "${told}"` : "";
  const fits = [`${head} ${marketingClientQuote(words)}${after}`,
    `${head} ${marketingClientQuote(words)}`,
    `${head} Their words are on the record, on the client's change.`]
    .find((x) => x.length <= MARKETING_ROW_ROOM)!;
  const ok = await marketingClientRow(store as MarketingStore,
      client, subject, fits, at, again ? { words, at } : undefined);
  if (!ok) throw new Error("the account manager could not be told");
}
