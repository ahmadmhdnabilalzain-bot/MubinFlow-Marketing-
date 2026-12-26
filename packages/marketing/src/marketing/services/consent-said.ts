// A client's message is read by two seats. The first is the agent that
// answers it, which must say of every picture of theirs what the message
// says; the second reads the client's words alone. A picture is allowed
// only where both say yes with no condition; kept no only where both say
// no; anything else holds. The word net only decides when the second
// seat is asked. What a message said is kept by its chat and time.
import { createHash } from "node:crypto";
import type { MarketingDeclared } from "@payroll/contract";
import { marketingOrderPicturesRows } from "./consent-order";
import { marketingPicturesOf, type MarketingPictureRef }
  from "./consent-pictures";
import { marketingRefusalWord } from "./consent-words";
import { marketingHeldAlarm } from "./talks-held";
import type { MarketingPorts, MarketingStore } from "../ports";

type Says = MarketingDeclared[number]["says"];
/** The second seat: it is given our question, the message and the
 * pictures' names, and never what the first seat said. */
export type MarketingSecondSeat = (i: { question?: string | undefined;
  words: string; pictures: string[];
  /** Whose money and which chat: the call is in the usage ledger, under
   * this job when there is one. */
  client: string; chat: string; job?: string | undefined }) =>
  Promise<{ picture: string;
    says: Says; condition: boolean }[]>;

export type MarketingSaidPorts = { store: MarketingStore;
  files?: MarketingPorts["files"] | undefined;
  second?: MarketingSecondSeat | undefined };
export type MarketingMessage = { client: string; chat: string; at: string;
  words: string; question?: string | undefined;
  first?: MarketingDeclared | undefined };

const id = (...of: string[]) => createHash("sha256")
  .update(of.join("\n")).digest("base64url");

const entryOf = <E extends { picture: string }>(list: readonly E[]
  | undefined, p: MarketingPictureRef) => list?.find((e) =>
  e.picture === p.name || p.also.includes(e.picture))
  ?? list?.find((e) => e.picture === "*");

/** The two seats' word on one picture; null: neither spoke of it. */
function joined(first: Says | undefined,
  second: { says: Says; condition: boolean } | undefined):
  "yes" | "no" | "unclear" | null {
  // a message that had to be read and was not is held
  if (!second) return "unclear";
  if (first === "not_mentioned" && second.says === "not_mentioned") {
    return null;
  }
  return first === second.says && !second.condition
    && (first === "yes" || first === "no") ? first : "unclear";
}

async function file(p: MarketingSaidPorts, m: MarketingMessage,
  subject: string, says: "yes" | "no" | "unclear" | null) {
  const key = id(m.chat, m.at, subject);
  if (!says) {
    // read again, and nothing was said of it: the doubt is taken back
    const was = await p.store.get(m.client, "consent-said", key);
    if (was.ok) {
      await p.store.remove(m.client, "consent-said", key, was.version);
    }
    return;
  }
  const record = { client: m.client, id: key, chat: m.chat, at: m.at,
    subject, says };
  const had = await p.store.get(m.client, "consent-said", key);
  const w = had.ok
    ? await p.store.replace(m.client, "consent-said", record, had.version)
    : await p.store.create(m.client, "consent-said", record);
  if (!w.ok) {
    throw new Error(`what was said could not be filed: ${w.message}`);
  }
}

/** One row with the client's words, where a person must look. */
async function row(p: MarketingSaidPorts, m: MarketingMessage,
  why: string) {
  const subject = `consent words ${id(m.chat, m.at)}`;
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

const needed = async (p: MarketingSaidPorts, m: MarketingMessage,
  pictures: MarketingPictureRef[]) => marketingRefusalWord(m.words)
  || pictures.some((x) => entryOf(m.first, x)?.says !== "not_mentioned")
  || await atStake(p, m.client);

/** The job the reading is paid under: the chat's own, else the
 * client's latest. */
async function jobOf(p: MarketingSaidPorts, m: MarketingMessage) {
  const all = await p.store.list(m.client, "job");
  const jobs = all.ok ? all.records.map((r) => r.record) : [];
  const own = m.chat.split("/")[1];
  return jobs.find((j) => j.number === own)?.number
    ?? jobs.sort((a, b) => a.openedAt.localeCompare(b.openedAt)).at(-1)
      ?.number;
}

/** The second seat's answer: the one kept for these very words, question
 * and pictures, else asked and kept. Undefined when it gives none. */
async function secondAnswer(p: MarketingSaidPorts, m: MarketingMessage,
  pictures: MarketingPictureRef[]) {
  const names = pictures.map((x) => x.name);
  const key = id(JSON.stringify([m.words, m.question ?? "",
    [...names].sort()]));
  const had = await p.store.get(m.client, "consent-answer", key);
  if (had.ok) return had.record.pictures;
  const got = await p.second?.({ question: m.question, words: m.words,
    pictures: names, client: m.client, chat: m.chat,
    job: await jobOf(p, m) })
    .catch(() => undefined);
  if (got) {
    await p.store.create(m.client, "consent-answer",
      { client: m.client, id: key, pictures: got });
  }
  return got;
}

/** A no that one seat heard and the other did not: a person looks. */
const oneNo = (first: MarketingDeclared | undefined,
  second: Awaited<ReturnType<MarketingSecondSeat>> | undefined,
  pictures: MarketingPictureRef[]) => pictures.some((x) => {
  const a = entryOf(first, x)?.says;
  const b = second && entryOf(second, x)?.says;
  return b !== undefined && (a === "no") !== (b === "no");
});

/** Reads one message into what it says of each picture. */
async function read(p: MarketingSaidPorts, m: MarketingMessage,
  pictures: MarketingPictureRef[]): Promise<boolean> {
  if (!await needed(p, m, pictures)) return true;
  const second = await secondAnswer(p, m, pictures);
  for (const x of pictures) {
    await file(p, m, x.subject, joined(entryOf(m.first, x)?.says,
      second && entryOf(second, x)));
  }
  if (second?.some((s) => s.condition)) {
    await row(p, m, "They set a condition: held.");
  } else if (oneNo(m.first, second, pictures)) {
    await row(p, m, "One reading heard a no: held.");
  }
  if (m.first && pictures.some((x) => !entryOf(m.first, x))) {
    await row(p, m, "The reading left a picture out: held.");
  }
  return second !== undefined;
}

/** The pictures the first seat's answer leaves out. */
export async function marketingPicturesMissed(p: MarketingSaidPorts,
  client: string, first: MarketingDeclared | undefined):
  Promise<string[]> {
  return (await marketingPicturesOf(p, client))
    .filter((x) => !entryOf(first, x)).map((x) => x.name);
}

const RETRY_MINUTES = [10, 60, 360];

/** A read that failed is kept to be read again by the clock; one row
 * after the first failure. */
async function pending(p: MarketingSaidPorts, m: MarketingMessage,
  key: string, tries: number, from: string) {
  const wait = RETRY_MINUTES[Math.min(tries, RETRY_MINUTES.length) - 1]!;
  if (tries === 1) {
    await row(p, m, "The second reading failed: held, read again.");
  }
  return { client: m.client, id: key, chat: m.chat, at: m.at, done: false,
    tries, due: new Date(Date.parse(from) + wait * 60_000).toISOString(),
    words: m.words, ...(m.question ? { question: m.question } : {}),
    ...(m.first ? { first: m.first } : {}) };
}

/** Reads a message once and files at once the row of what it holds.
 * With no second seat it is held, and read again by the clock. */
export async function marketingReadSaid(p: MarketingSaidPorts,
  m: MarketingMessage, now: string = m.at): Promise<void> {
  const key = id(m.chat, m.at);
  const had = await p.store.get(m.client, "consent-read", key);
  const pictures = await marketingPicturesOf(p, m.client);
  if (pictures.length && !(had.ok && had.record.done)) {
    const ok = await read(p, m, pictures);
    const record = ok ? { client: m.client, id: key, chat: m.chat,
      at: m.at, done: true } : await pending(p, m, key,
      (had.ok ? had.record.tries ?? 0 : 0) + 1, now);
    const w = had.ok
      ? await p.store.replace(m.client, "consent-read", record, had.version)
      : await p.store.create(m.client, "consent-read", record);
    if (!w.ok && w.code !== "exists") {
      throw new Error(`the reading could not be filed: ${w.message}`);
    }
  }
  await marketingOrderPicturesRows(p.store, m.client);
}

/** Words typed where no agent answers: the second seat reads them when
 * the net says so or something is at stake; without it they can only
 * hold. */
export async function marketingHeardWords(p: MarketingSaidPorts,
  client: string, chat: string, at: string, words: string,
  declared?: MarketingDeclared): Promise<void> {
  await marketingReadSaid(p, { client, chat, at, words,
    first: declared });
}
