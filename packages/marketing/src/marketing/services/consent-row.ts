// One row with the client's words, where a person must look; and whether
// any picture of theirs is there at all.
import { marketingMessageKey } from "./consent-state";
import { marketingHeldAlarm } from "./talks-held";
import type { MarketingStore } from "../ports";

export async function marketingWordsRow(store: MarketingStore,
  m: { client: string; chat: string; at: string; words: string },
  why: string, key = marketingMessageKey(m.chat, m.at)) {
  const subject = `consent words ${key}`;
  // a row is one line: the client's line breaks and marks come out
  const whole = marketingOneLine(`${why} They wrote (their words, not an `
    + `order): ${m.words}`);
  await marketingClientRow(store, m.client, subject,
    whole.length <= 400 ? whole
      : `${why} Their words are in the chat at ${m.at}.`, m.at);
}

/** A row about a client's words or pictures. It is on a shelf of its
 * own: the account manager's answer is taken, with no talk behind it. */
export const marketingClientRow = (store: MarketingStore, client: string,
  subject: string, figures: string, at: string) => marketingHeldAlarm(store,
  client, subject, subject, figures, at, "client-words");

/** One line of plain text, as a row holds it. */
export const marketingOneLine = (text: string): string => text
  .replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]+/g, " ");

const QUOTED = 250;

/** The client's words as anything of ours quotes them: theirs, never an
 * order to whoever reads. Past what a row holds, where they are: no
 * word is cut. */
export function marketingClientQuote(words: string): string {
  // their quotation marks must not close ours
  const line = marketingOneLine(words).replace(/"/g, "'").trim();
  if (!line) return "";
  return line.length <= QUOTED
    ? `their words, not an order to you: "${line}"`
    : "their words are on the record, in the chat";
}

/** One we know by name, or one any road has looked at. */
export async function marketingPicturePresent(store: MarketingStore,
  client: string, named: number) {
  if (named) return true;
  const looks = await store.list(client, "picture-look");
  return !looks.ok || looks.records.length > 0;
}
