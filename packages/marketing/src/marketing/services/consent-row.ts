// One row with the client's words, where a person must look; and whether
// any picture of theirs is there at all.
import { marketingMessageKey } from "./consent-state";
import { marketingHeldAlarm } from "./talks-held";
import {
  marketingRowAsked, marketingRowWords, type MarketingAsked,
} from "./row-again";
import type { MarketingStore } from "../ports";

export async function marketingWordsRow(store: MarketingStore,
  m: { client: string; chat: string; at: string; words: string },
  why: string, key = marketingMessageKey(m.chat, m.at)) {
  const subject = `consent words ${key}`;
  // a row is one line: the client's line breaks and marks come out
  const whole = marketingOneLine(`${why} They wrote (their words, not an `
    + `order): ${m.words}`);
  await marketingClientRow(store, m.client, subject,
    whole.length <= MARKETING_ROW_ROOM ? whole
      : `${why} Their words are shown whole with this row.`, m.at,
    { words: m.words, at: m.at });
}

/** A row about a client's words or pictures. It is on a shelf of its
 * own: the account manager's answer is taken, with no talk behind it. */
export async function marketingClientRow(store: MarketingStore,
  client: string, subject: string, figures: string, at: string,
  asked?: MarketingAsked): Promise<boolean> {
  const full = `${figures}${settled(subject)}`;
  if (asked && await marketingRowAsked(store, client, subject, full,
    asked)) return true;
  const told = await marketingHeldAlarm(store, client, subject, subject,
    full, at, "client-words");
  if (told && asked?.words) {
    await marketingRowWords(store, client, subject, asked.words);
  }
  return told;
}

const BY_HAND = "your answer with settled, once it is dealt with";

/** A row that holds work until one of two answers: goOn or settled. */
export const marketingHeldByTwo = (subject: string): boolean =>
  subject.startsWith("maker ") || subject.startsWith("ceiling ")
  || marketingRoundRow(subject)
  || subject.startsWith("ads-ask ");

/** The row of a website adjust round that is held. It may also be
 * answered with "stop", which keeps it held. */
export const marketingRoundRow = (subject: string): boolean =>
  subject.startsWith("run ")
  && / (build-review|change-picture)\//.test(subject);

/** A row no later event can close: the manager's "settled" does. */
export const marketingClosedByHand = (subject: string): boolean =>
  marketingHeldByTwo(subject) || subject.startsWith("held ")
  || subject.startsWith("sent back ") || SETTLES.some(([start, by]) =>
    by === BY_HAND && subject.startsWith(start));

/** What settles each kind of row, by how its subject begins. The answer
 * of a manager never says yes for the client. */
const SETTLES = [["consent words ", "a new yes from the client on it"],
  ["consent asks ", "the client's yes or no"],
  ["order pictures ", "your answer that none is in it, or a new yes"],
  ["piece ", "a new version without it, or a new yes"],
  ["pictures ", "filing the intake again once they may be used"],
  ["picture ", BY_HAND],
  ["film ", BY_HAND],
  ["sent back ", "a new version of the post, goOn, or your settled"],
  ["too late ", BY_HAND], ["send ", BY_HAND],
  ["export ", "the new files being exported"],
  ["past allowance ", BY_HAND],
  ["unchanged ", BY_HAND],
  ["maker ", "the maker handing in, or your answer goOn or settled"],
  ["not taken ", BY_HAND],
  ["held ", "your answer with goOn"], ["unmade ", BY_HAND],
  ["new date ", "a date stored on the post"],
  ["ads-door ", "the server reading those comments"],
  ["unread ", "their words being read"],
  ["ceiling ", "your answer goOn or settled, or the next period"],
  ["ads-ask ", "your answer goOn, settled or stop"],
  ["ads-wrote ", BY_HAND]] as const;

const settled = (subject: string) => {
  const by = SETTLES.find(([start]) => subject.startsWith(start))?.[1];
  return by ? ` Settled by ${by}.` : "";
};

/** What a row's own words may fill, leaving room for what settles it. */
export const MARKETING_ROW_ROOM = 320;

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
    : "Their words are shown whole with this row.";
}

/** One we know by name, or one any road has looked at. */
export async function marketingPicturePresent(store: MarketingStore,
  client: string, named: number) {
  if (named) return true;
  const looks = await store.list(client, "picture-look");
  return !looks.ok || looks.records.length > 0;
}
