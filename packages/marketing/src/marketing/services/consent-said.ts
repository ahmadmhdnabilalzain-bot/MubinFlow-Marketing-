// A client's message is read by two seats. The first is the agent that
// answers it, which must say of every picture of theirs what the message
// says; the second reads the client's words alone. A picture is allowed
// only where both say yes with no condition; kept no only where both say
// no; anything else holds. The word net only decides when the second
// seat is asked. What a message said is kept by its chat and time.
import type { MarketingDeclared } from "@payroll/contract";
import { MARKETING_CLIENT_CHATS } from "./consent-chats";
import { marketingAskEarlier } from "./consent-earlier";
import { marketingPicturePresent, marketingWordsRow }
  from "./consent-row";
import { marketingJoined } from "./consent-joined";
import { marketingConsentLift } from "./consent-lift";
import {
  marketingAskClosed, marketingAskDue, marketingAskOpened,
  marketingSaidFiled,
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
import {
  marketingConsentKey, marketingMessageKey, MARKETING_STANDING,
} from "./consent-state";
import { marketingRefusalWord } from "./consent-words";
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

const needed = async (p: MarketingSaidPorts, m: MarketingMessage,
  pictures: MarketingPictureRef[]) => marketingRefusalWord(m.words)
  || pictures.some((x) => entryOf(m.first, x)?.says !== "not_mentioned")
  || await atStake(p, m.client);

/** A plain no: its row is filed once the order's rows are. */
const SAID_NO = "They said no: not used.";

/** Why a person must look at this message, if they must. */
function why(m: MarketingMessage, pictures: MarketingPictureRef[],
  second: MarketingSecondAnswer, held: boolean, says: string[],
  refused: boolean) {
  if (second.pictures.some((s) => s.condition)) {
    return "They set a condition: held.";
  }
  if (m.first && pictures.some((x) => !entryOf(m.first, x))) {
    return "The reading left a picture out: held.";
  }
  if (refused) return SAID_NO;
  if (!held) return null;
  return says.length ? `Held on their words "${says.join(" ")}".`
    : "Their words may refuse a picture: held.";
}

/** Files what the two seats' words come to, and the row of what holds. */
async function judged(p: MarketingSaidPorts, m: MarketingMessage,
  pictures: MarketingPictureRef[], second: MarketingSecondAnswer,
  asked: string[]) {
  const says = marketingSentencesHeld(asked, second.sentences);
  // a page has no answering agent to speak of pictures
  const owed = !m.chat.startsWith("page/");
  let held = says.length > 0;
  let refused = false;
  for (const x of pictures) {
    const is = marketingJoined({ first: entryOf(m.first, x)?.says,
      second: entryOf(second.pictures, x), owed, net: says.length > 0 });
    held ||= is === "unclear";
    refused ||= is === "no";
    await marketingSaidFiled(p.store, m, x.subject, is);
  }
  // no picture by name yet: it stands for every later one
  if (!pictures.length && (held || second.pictures.some((s) =>
    s.condition || s.says === "no" || s.says === "unclear"))) {
    held = true;
    await marketingSaidFiled(p.store, m, MARKETING_STANDING, "unclear");
  }
  const look = why(m, pictures, second, held, says, refused);
  if (look && look !== SAID_NO) await marketingWordsRow(p.store, m, look);
  return look === SAID_NO;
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
  pictures: MarketingPictureRef[], key: string, tries: number,
  now: string) {
  await marketingAskOpened(p.store, { ...openOf(m, key), tries,
    due: marketingAskDue(tries, now) });
  const failed = "The second reading failed: held, read again.";
  // asked before and never filed: something dies on it
  if (tries > 2) await marketingWordsRow(p.store, m, failed);
  const asked = marketingAskedSentences(m.words);
  const names = pictures.map((x) => x.name);
  const second = await marketingSecondAnswer(p, m,
    names.length ? names : ["*"], asked);
  if (!second) {
    await marketingWordsRow(p.store, m, failed);
    return false;
  }
  const no = await judged(p, m, pictures, second, asked);
  await marketingAskClosed(p.store, m, key);
  return no;
}

/** With no picture yet nothing is bought. A chat's lines are on file
 * already; words typed on a page are kept here, for they are not. */
async function keep(p: MarketingSaidPorts, m: MarketingMessage,
  key: string) {
  if (!MARKETING_CLIENT_CHATS.some((c) => m.chat.startsWith(`${c}/`))) {
    await marketingAskOpened(p.store, { ...openOf(m, key), kept: true });
  }
}

/** Reads one message: before any picture, later; with one, now. */
async function one(p: MarketingSaidPorts, m: MarketingMessage,
  key: string, now: string) {
  const had = await p.store.get(m.client, "consent-read", key);
  // two messages of one instant are told apart by their words
  if (had.ok && (had.record.kept || had.record.done
    && had.record.of === marketingConsentKey(m.words))) return false;
  const pictures = await marketingPicturesOf(p, m.client);
  if (!await marketingPicturePresent(p.store, m.client, pictures.length)) {
    if (!had.ok) await keep(p, m, key);
  } else if (await needed(p, m, pictures)) {
    return ask(p, m, pictures, key,
      (had.ok ? had.record.tries ?? 0 : 0) + 1, now);
  } else {
    await marketingAskClosed(p.store, m, key);
  }
  return false;
}

/** A clear no always has its one row: the order's own, which quotes it,
 * else one for the words. */
async function noRow(p: MarketingSaidPorts, m: MarketingMessage) {
  const open = await p.store.list(m.client, "alarm", (a) => !a.closedAt
    && !a.answer && a.subject.startsWith("order pictures "));
  if (!open.ok || !open.records.length) {
    await marketingWordsRow(p.store, m, SAID_NO);
  }
}

/** Reads a message once, what was never read before it first, and files
 * at once the row of what it holds. With no second seat it is held, and
 * read again by the clock. */
export async function marketingReadSaid(p: MarketingSaidPorts,
  m: MarketingMessage, now: string = m.at): Promise<void> {
  const key = marketingMessageKey(m.chat, m.at);
  await marketingAskEarlier(p, m.client, now, key);
  const no = await one(p, m, key, now);
  await marketingOrderPicturesRows(p.store, m.client);
  if (no) await noRow(p, m);
  await marketingConsentLift(p.store, m.client, now);
}

/** Words typed where no agent answers: the second seat reads them when
 * something is at stake; without it they can only hold. */
export async function marketingHeardWords(p: MarketingSaidPorts,
  client: string, chat: string, at: string, words: string,
  declared?: MarketingDeclared): Promise<void> {
  // pasted tabs and returns: a space and a line break, else as typed
  const typed = words.replace(/\r\n?/g, "\n").replace(/\t/g, " ");
  await marketingReadSaid(p, { client, chat, at, words: typed,
    first: declared });
}
