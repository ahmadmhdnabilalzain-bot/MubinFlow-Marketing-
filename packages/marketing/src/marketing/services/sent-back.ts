// A client's request no maker takes up by itself goes to the account
// manager, once, with the client's words quoted as theirs.
import { marketingClientQuote } from "./consent-row";
import { marketingHeldAlarm } from "./talks-held";
import type { MarketingStore, MarketingStoreOps } from "../ports";

export async function marketingSentBackRow(store: MarketingStoreOps,
  client: string, subject: string, what: string, words: string,
  at: string): Promise<void> {
  const whole = `${what} Take it up with them; nothing makes it by itself. `
    + marketingClientQuote(words);
  const told = await marketingHeldAlarm(store as MarketingStore, client,
    subject, subject, whole, at);
  if (!told) throw new Error("the account manager could not be told");
}
