// A client's message is read by two seats. The first is the agent that
// answers it, which must say of every picture of theirs what the message
// says; the second reads the client's words alone. A picture is allowed
// only where both say yes with no condition; kept no only where both say
// no; anything else holds. The word net only decides when the second
// seat is asked. What a message said is kept by its chat and time.
import type { MarketingDeclared } from "@payroll/contract";
import { marketingJoined } from "./consent-joined";
import { marketingConsentLift } from "./consent-lift";
import {
  marketingAskClosed, marketingAskDue, marketingAskOpened,
  marketingReadFiled, marketingSaidFiled,
} from "./consent-open";
import { marketingOrderPicturesRows } from "./consent-order";
import { marketingPicturesOf, type MarketingPictureRef }
  from "./consent-pictures";
import {
  marketingSecondAnswer, type MarketingSecondAnswer,
  type MarketingSecondSeat,
} from "./consent-second";
import {
  marketingAskedSentences, marketingSentencesHeld,
} from "./consent-sentences";
import { marketingMessageKey, MARKETING_STANDING }
  from "./consent-state";
import { marketingRefusalWord } from "./consent-words";
import { marketingHeldAlarm } from "./talks-held";
import type { MarketingPorts, MarketingStore } from "../ports";

export type { MarketingSecondSeat } from "./consent-second";

export type MarketingSaidPorts = { store: MarketingStore;
  files?: MarketingPorts["files"] | undefined;
  second?: MarketingSecondSeat | undefined };
export type MarketingMessage = { client: string; chat: string; at: string;
  words: string; question?: string | undefined;
  first?: MarketingDeclared | undefined };

const entryOf = <E extends { picture: string }>(list: readonly E[]
  | undefined, p: MarketingPictureRef) => list?.find((e) =>
  e.picture === p.name || p.also.includes(e.picture))
  ?? list?.find((e) => e.picture === "*");

/** One row with the client's words, where a person must look. */
async function row(p: MarketingSaidPorts, m: MarketingMessage,
  why: string) {
  const subject = `consent words ${marketingMessageKey(m.chat, m.at)}`;
  const whole = `${why} They wrote: ${m.words}`;
  await marketingHeldAlarm(p.store, m.client, subject, subject,
    whole.length <= 400 ? whole
      : `${why} Their words are in the chat at ${m.at}.`, m.at);
}

/** Whether a question about a picture is open, or one is in use: then
 * every message is read, so that no refusal slips past. */
async function atStake(p: MarketingSaidPorts, client: string) {
  const asked = await p.store.list(client, "client-consent");
  const filed = await p.store.list(client, "web-material");
  const marks = await p.store.list(client, "picture-marks");
  if (!asked.ok || !filed.ok || !marks.ok) return true;
  return filed.records.length > 0
    || marks.records.some((r) => r.record.uploads.some((u) => u.allowed))
    || asked.records.some((r) => r.record.kind !== "list"
      && (r.record.answer === "open" || r.record.answer === "yes"));
}

/** Whether a picture of theirs is there at all: one we know by name,
 * or one any road has looked at. */
async function present(p: MarketingSaidPorts, client: string,
  pictures: MarketingPictureRef[]) {
  if (pictures.length) return true;
  const looks = await p.store.list(client, "picture-look");
  return !looks.ok || looks.records.length > 0;
}

const needed = async (p: MarketingSaidPorts, m: MarketingMessage,
  pictures: MarketingPictureRef[]) => marketingRefusalWord(m.words)
  || pictures.some((x) => entryOf(m.first, x)?.says !== "not_mentioned")
  || await atStake(p, m.client);

type Seen = { pictures: MarketingPictureRef[]; kept: boolean };

/** Why a person must look at this message, if they must. */
function why(m: MarketingMessage, seen: Seen,
  second: MarketingSecondAnswer, held: boolean, says: string[]) {
  if (second.pictures.some((s) => s.condition)) {
    return "They set a condition: held.";
  }
  if (!seen.kept && m.first
    && seen.pictures.some((x) => !entryOf(m.first, x))) {
    return "The reading left a picture out: held.";
  }
  if (!held) return null;
  return says.length ? `Held on their words "${says.join(" ")}".`
    : "Their words may refuse a picture: held.";
}

/** Files what the two seats' words come to, and the row of what holds. */
async function judged(p: MarketingSaidPorts, m: MarketingMessage,
  seen: Seen, second: MarketingSecondAnswer, asked: string[]) {
  const says = marketingSentencesHeld(asked, second.sentences);
  // a page or a kept sentence had no answering agent speak of pictures
  const owed = !seen.kept && !m.chat.startsWith("page/");
  let held = says.length > 0;
  for (const x of seen.pictures) {
    const is = marketingJoined({ first: entryOf(m.first, x)?.says,
      second: entryOf(second.pictures, x), owed, net: says.length > 0 });
    held ||= is === "unclear";
    await marketingSaidFiled(p.store, m, x.subject, is);
  }
  // said before the picture was there: it stands for every later one
  const early = seen.kept || !seen.pictures.length;
  if (early && (says.length > 0 || second.pictures.some((s) =>
    s.condition || s.says === "no" || s.says === "unclear"))) {
    held = true;
    await marketingSaidFiled(p.store, m, MARKETING_STANDING, "unclear");
  }
  const look = why(m, seen, second, held, says);
  if (look) await row(p, m, look);
}

/** The pictures the first seat's answer leaves out. */
export async function marketingPicturesMissed(p: MarketingSaidPorts,
  client: string, first: MarketingDeclared | undefined):
  Promise<string[]> {
  return (await marketingPicturesOf(p, client))
    .filter((x) => !entryOf(first, x)).map((x) => x.name);
}

/** What is kept to ask about a message again. */
const openOf = (m: MarketingMessage, key: string) => ({
  client: m.client, id: key, chat: m.chat, at: m.at, done: false,
  words: m.words, ...(m.question ? { question: m.question } : {}),
  ...(m.first ? { first: m.first } : {}) });

/** Asks the second seat, the asking on file first. With no answer the
 * hold stays, the clock asks again, and one row says so. */
async function ask(p: MarketingSaidPorts, m: MarketingMessage,
  seen: Seen, key: string, tries: number, now: string) {
  await marketingAskOpened(p.store, { ...openOf(m, key), tries,
    due: marketingAskDue(tries, now),
    ...(seen.kept ? { kept: true } : {}) });
  const failed = "The second reading failed: held, read again.";
  // asked before and never filed: something dies on it
  if (tries > 2) await row(p, m, failed);
  const asked = marketingAskedSentences(m.words);
  const names = seen.pictures.map((x) => x.name);
  const second = await marketingSecondAnswer(p, m,
    names.length ? names : ["*"], asked);
  if (!second) return row(p, m, failed);
  await judged(p, m, seen, second, asked);
  await marketingAskClosed(p.store, m, key);
}

/** With no picture yet nothing is bought and nothing held: words that
 * may refuse one are kept until the first comes. */
async function keep(p: MarketingSaidPorts, m: MarketingMessage,
  key: string) {
  if (marketingAskedSentences(m.words).length
    || m.first?.some((x) => x.says === "no")) {
    await marketingAskOpened(p.store, { ...openOf(m, key), kept: true });
  }
}

/** Reads a message once and files at once the row of what it holds.
 * With no second seat it is held, and read again by the clock. */
export async function marketingReadSaid(p: MarketingSaidPorts,
  m: MarketingMessage, now: string = m.at): Promise<void> {
  const key = marketingMessageKey(m.chat, m.at);
  const had = await p.store.get(m.client, "consent-read", key);
  const pictures = await marketingPicturesOf(p, m.client);
  if (!(had.ok && had.record.done)) {
    const kept = had.ok && had.record.kept === true;
    if (!await present(p, m.client, pictures)) {
      if (!had.ok) await keep(p, m, key);
    } else if (kept || await needed(p, m, pictures)) {
      await ask(p, m, { pictures, kept }, key,
        (had.ok ? had.record.tries ?? 0 : 0) + 1, now);
    } else {
      await marketingReadFiled(p.store, { client: m.client, id: key,
        chat: m.chat, at: m.at, done: true });
    }
  }
  // a picture is there now: ask what was kept from before it
  if (await present(p, m.client, pictures)) {
    await marketingAskKept(p, m.client, now);
  }
  await marketingOrderPicturesRows(p.store, m.client);
  await marketingConsentLift(p.store, m.client, now);
}

/** Asks about the sentences kept from before there was any picture, now
 * that one is coming. */
export async function marketingAskKept(p: MarketingSaidPorts,
  client: string, now: string): Promise<void> {
  const open = await p.store.list(client, "consent-read",
    (r) => !r.done && r.kept === true && !r.due);
  if (!open.ok) throw new Error("consent cannot be read");
  const pictures = await marketingPicturesOf(p, client);
  for (const { record: r } of open.records) {
    await ask(p, { client, chat: r.chat, at: r.at, words: r.words!,
      question: r.question, first: r.first }, { pictures, kept: true },
    r.id, 1, now);
  }
}

/** Words typed where no agent answers: the second seat reads them when
 * something is at stake; without it they can only hold. */
export async function marketingHeardWords(p: MarketingSaidPorts,
  client: string, chat: string, at: string, words: string,
  declared?: MarketingDeclared): Promise<void> {
  await marketingReadSaid(p, { client, chat, at, words,
    first: declared });
}
