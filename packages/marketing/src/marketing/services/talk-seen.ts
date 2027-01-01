// What the ruling manager reads of a client's job besides the talk and
// the work (engine MarketingSeen), from the store: every door reads here.
// Where the store holds none, or cannot be read, this refuses aloud, with
// one alarm: nothing stands in for the client.
import { HELD_TO } from "../../../../../tools/lib/held-to.mjs";
import type { MarketingPorts } from "../ports";
import { marketingHeldAlarm, marketingHeldOver } from "./talks-held";
import { MarketingUnread } from "./talks-read";
import { MarketingOrderAsked, type MarketingMatterAbout } from "./matter-order";
import {
  marketingOrderWords, marketingWordsShown,
} from "./order-words";
import { marketingOwnTurns } from "./order-words-kinds";

type Store = MarketingPorts["store"];
type Said = { from: string; text: string; at: string };

/** What was said on the order `of`, as a ruler reads it, each turn with
 * who said it; [] where the client wrote nothing on it. `live`: the
 * turns of the chat in hand. */
export async function marketingChatted(store: Store, client: string,
  of: string | undefined, live: readonly Said[] = [],
  whole = false, about: MarketingMatterAbout = {}): Promise<string[]> {
  const got = await marketingOrderWords(store, client, of, whole, about);
  const { said, loose, several } = got;
  const all = [...said, ...marketingOwnTurns(live).filter((t) =>
    !said.some((s) => s.at === t.at && s.text === t.text))
    .map((t) => ({ ...t, order: got.order }))]
    .sort((a, b) => a.at.localeCompare(b.at));
  return loose.length || all.some((t) => t.from === "client")
    ? marketingWordsShown({ said: all, loose, several, order: got.order,
      ended: got.ended },
      of === undefined && got.order === undefined) : [];
}

/** One row for the client's missing words: answered with them still
 * missing, it opens again and says how often it was answered. */
async function noWords(store: Store, client: string) {
  const subject = `no words of client ${client}`;
  const got = await store.get(client, "alarm", `talk-held/${subject}`);
  const times = !got.ok ? 0 : [...got.record.history ?? [], got.record]
    .filter((x) => x.answer).length;
  return { subject, note: times
    ? ` Answered ${times} time(s), and they are still missing.` : "" };
}

/** The alarm of this miss. One that was answered with the part still
 * unreadable is done with: the next miss has its own, `#n`. */
async function missing(store: Store, client: string,
  name: string): Promise<string> {
  for (let n = 1; ; n += 1) {
    const subject = n > 1 ? `${name} #${n}` : name;
    const got = await store.get(client, "alarm", `talk-held/${subject}`);
    if (!got.ok || !got.record.answer) return subject;
  }
}

const WAITING = / Matters waiting: (.*)\.$/;

/** The one row of a miss: open, it lists the matters that wait on it. */
async function missRow(store: Store, client: string, what: string) {
  const subject = await missing(store, client, what);
  const got = await store.get(client, "alarm", `talk-held/${subject}`);
  const figures = got.ok && got.record.closedAt === undefined
    ? got.record.figures : undefined;
  return { subject, why: figures?.replace(WAITING, ""),
    waiting: WAITING.exec(figures ?? "")?.[1]!.split(", ") ?? [] };
}

async function tell(store: Store, client: string, what: string,
  subject: string, why: string, waiting: readonly string[]) {
  if (!await marketingHeldAlarm(store, client, subject, what,
    `${why} Matters waiting: ${waiting.join(", ")}.`,
    new Date().toISOString(), "client-words", HELD_TO)) {
    throw new Error(`no alarm could be raised: ${why}`);
  }
}

/** `matter` read what it needs: it leaves the row, the last closes it. */
async function ruled(store: Store, client: string, what: string,
  matter: string) {
  const row = await missRow(store, client, what);
  const left = row.waiting.filter((m) => m !== matter);
  if (left.length === row.waiting.length) return;
  if (left.length) {
    return tell(store, client, what, row.subject, row.why!, left);
  }
  await marketingHeldOver(store, client, row.subject, "it was read",
    new Date().toISOString());
}

let writing: Promise<unknown> = Promise.resolve();

/** The row is read and written whole: one writer at a time, or two
 * matters failing at once would each list only itself. */
function inTurn<T>(work: () => Promise<T>): Promise<T> {
  const next = writing.then(work, work);
  writing = next.catch(() => undefined);
  return next;
}

/** `read`, or the refusal told: the next pass reads again. */
async function told<T>(store: Store, client: string, what: string,
  matter: string, read: () => Promise<T>): Promise<T> {
  let got: T;
  try {
    got = await read();
  } catch (e) {
    const why = (e as Error).message;
    // the matter's own row asks which order: no second row
    if (e instanceof MarketingOrderAsked) throw new MarketingUnread(why);
    await inTurn(async () => {
      const row = await missRow(store, client, what);
      await tell(store, client, what, row.subject, why,
        [...new Set([...row.waiting, matter])]);
    });
    throw new MarketingUnread(why);
  }
  await inTurn(() => ruled(store, client, what, matter));
  return got;
}

export const MARKETING_NO_WORDS = "The client has written nothing in "
  + "the chat; their answers stand in the brief.";

/** The client's own words, whole: what they typed in a form, question
 * beside answer, and the chat, oldest first; null where the client
 * wrote nothing. `live`: the turns of a chat in hand. */
async function words(store: Store, client: string,
  of: string | undefined, form: object, live: readonly Said[],
  whole = false, about: MarketingMatterAbout = {}): Promise<string | null> {
  const filled = Array.isArray(form) ? form.map(String)
    : Object.entries(form).map(([q, a]) =>
      `${q}: ${typeof a === "string" ? a : JSON.stringify(a)}`);
  const said = await told(store, client, `words of ${client} unread`,
    about.matter ?? of ?? "a matter",
    () => marketingChatted(store, client, of, live, whole, about));
  if (!filled.length && !said.length) return null;
  return [...filled.length
    ? ["The form, as the client filled it:", ...filled] : [],
  ...said.length
    ? ["The chat, whole, in order, each turn with who said it:", ...said]
    : []].join("\n");
}

/** The words as a manager's ruling task holds them: a client who wrote
 * nothing is said to have, so no talk waits on words that never come. */
export async function marketingRulerWords(store: Store, client: string,
  of: string | undefined, form: object = {},
  live: readonly Said[] = [], whole = false, about?: MarketingMatterAbout):
  Promise<string> {
  const got = await words(store, client, of, form, live, whole, about);
  if (got !== null) return got;
  // "nothing" is said only of what was looked at
  const seen = await marketingOrderWords(store, client, of, true);
  return seen.several || seen.rebought
    ? "The client has written nothing on this order." : MARKETING_NO_WORDS;
}

/** The words where a search, ads or read-back ruling needs them. Where
 * the store holds none this refuses aloud, with one alarm: nothing
 * stands in for the client. */
export async function marketingClientWords(store: Store, client: string,
  of: string | undefined, form: object = {},
  live: readonly Said[] = []): Promise<string> {
  const got = await words(store, client, of, form, live);
  if (got !== null) return got;
  const { subject, note } = await noWords(store, client);
  const why = `client ${client} has no form answers and no chat message `
    + "on record: the account manager must get the client's words "
    + `before this is ruled${note}`;
  // the next pass reads the store again: this shelf keeps the answer
  if (!await marketingHeldAlarm(store, client, subject,
    `no words of client ${client}`, why, new Date().toISOString(),
    "client-words", HELD_TO)) {
    throw new Error(`no alarm could be raised: ${why}`);
  }
  throw new MarketingUnread(why);
}

/** The newest version of the job's brief the client signed, whole. `of`
 * is the job's number, or the order the job was opened for. */
export async function marketingBriefOnFile(store: Store, client: string,
  of: string): Promise<string | null> {
  const jobs = await store.list(client, "job", (j) => j.order === of);
  if (!jobs.ok) throw new Error(`the signed brief: ${jobs.message}`);
  const job = jobs.records[0]?.record.number ?? of;
  const got = await store.list(client, "document", (d) =>
    d.jobNumber === job && d.envelope.artifact === "client-brief");
  if (!got.ok) throw new Error(`the signed brief: ${got.message}`);
  const signed = got.records.map((r) => r.record).filter((r) =>
    r.envelope.status === "signed-off"
    && r.envelope.clientApproval !== undefined)
    .sort((a, b) => b.envelope.version - a.envelope.version)[0];
  return signed ? JSON.stringify(signed.body) : null;
}

/** The signed brief where one must stand. */
export const marketingSignedBrief = (store: Store, client: string,
  of: string, matter = of): Promise<string> =>
  told(store, client, `brief of ${of} unread`, matter, async () => {
    const brief = await marketingBriefOnFile(store, client, of);
    if (brief === null) {
      throw new Error(`${of} has no signed brief on record`);
    }
    return brief;
  });

export const MARKETING_NO_ORDER = "No order is tied to this.";

export const MARKETING_WHOLE_CLIENT = "This matter is the client's as a "
  + "whole: no one order's brief goes with it.";
const NOT_YET = "No signed brief is on file for this order yet.";

/** The brief of a matter: of the order named, else of the client's one
 * order. Something sold under a named order (a job) must have its signed
 * brief; before that there is none to wait for. */
async function matterBrief(store: Store, client: string,
  named: string | undefined, whole: boolean, about: MarketingMatterAbout):
  Promise<string> {
  // the order the matter's words were read of, where it names none
  const seen = named === undefined
    ? await marketingOrderWords(store, client, named, whole, about)
    : undefined;
  const of = named ?? seen?.order;
  const jobs = await store.list(client, "job");
  if (!jobs.ok) throw new Error(`the order's job: ${jobs.message}`);
  const all = jobs.records.map((r) => r.record);
  const orders = [...new Set(all.flatMap((j) => j.order ?? []))];
  if (of === undefined) {
    if (seen!.several) return MARKETING_WHOLE_CLIENT;
    if (orders.length !== 1) return MARKETING_NO_ORDER;
  }
  if (of !== undefined
    && all.some((j) => j.order === of || j.number === of)) {
    return marketingSignedBrief(store, client, of, about.matter ?? of);
  }
  return await marketingBriefOnFile(store, client, of ?? orders[0]!)
    ?? NOT_YET;
}

/** The ruler's view of a matter that may name no order. `whole`: the
 * matter is the client's as a whole, not one piece of work. */
export async function marketingMatterSeen(store: Store, client: string,
  of: string | undefined, work: string, whole = false,
  about: MarketingMatterAbout = {}) {
  const said = await marketingRulerWords(store, client, of, {}, [], whole,
    about);
  return { brief: await matterBrief(store, client, of, whole, about),
    client: said, work };
}

/** The ruler's view of a job whose work is `work` (with its versions).
 * `held` is the confirmed brief where the order itself keeps it. */
export async function marketingJobSeen(store: Store, client: string,
  job: string, work: string, held?: object, form?: object) {
  return { brief: held ? JSON.stringify(held)
    : await marketingSignedBrief(store, client, job),
    client: await marketingClientWords(store, client, job, form), work };
}
