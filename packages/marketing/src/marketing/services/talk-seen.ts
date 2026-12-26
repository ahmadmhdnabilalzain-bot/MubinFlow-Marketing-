// What the ruling manager reads of a client's job besides the talk and
// the work (engine MarketingSeen), from the store: every door reads here.
// A client who wrote nothing is said to have written nothing. Words or a
// brief that should be there and cannot be read refuse, with one alarm.
import type { MarketingPorts } from "../ports";
import { marketingHeldAlarm } from "./talks-held";

type Store = MarketingPorts["store"];
type Said = { from: string; text: string; at: string };
const CHATS = ["intake-chat", "adjust-chat", "concept-chat",
  "scene-chat"] as const;

/** Every message the client wrote, in every chat. */
export async function marketingChatted(store: Store, client: string,
  live: readonly Said[] = []): Promise<string[]> {
  const said: Said[] = [];
  for (const kind of CHATS) {
    const got = await store.list(client, kind);
    if (!got.ok) throw new Error(`the client's words: ${got.message}`);
    for (const r of got.records) {
      const x = r.record as { client: string; turns: Said[] };
      if (x.client !== client) continue;
      said.push(...x.turns.filter((t) => t.from === "client"));
    }
  }
  for (const t of live.filter((x) => x.from === "client")) {
    if (!said.some((s) => s.at === t.at && s.text === t.text)) said.push(t);
  }
  return said.sort((a, b) => a.at.localeCompare(b.at)).map((t) => t.text);
}

export const MARKETING_NO_WORDS = "The client has written nothing in "
  + "the chat; their answers stand in the brief.";

/** A refusal the account manager has already been told of. */
export class MarketingUnread extends Error {}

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

/** `read`, or the refusal told: the next pass reads again. */
async function told<T>(store: Store, client: string, what: string,
  read: () => Promise<T>): Promise<T> {
  try {
    return await read();
  } catch (e) {
    const why = (e as Error).message;
    const subject = await missing(store, client, what);
    if (!await marketingHeldAlarm(store, client, subject, what, why,
      new Date().toISOString(), "client-words")) {
      throw new Error(`no alarm could be raised: ${why}`);
    }
    throw new MarketingUnread(why);
  }
}

/** The client's own words, whole: what they typed in a form, question
 * beside answer, and every chat message, oldest first. `live`: the turns
 * of a chat in hand, which the store may not hold yet. */
export async function marketingClientWords(store: Store, client: string,
  form: object = {}, live: readonly Said[] = []): Promise<string> {
  const filled = Array.isArray(form) ? form.map(String)
    : Object.entries(form).map(([q, a]) =>
      `${q}: ${typeof a === "string" ? a : JSON.stringify(a)}`);
  const said = await told(store, client, `words of ${client} unread`,
    () => marketingChatted(store, client, live));
  if (!filled.length && !said.length) return MARKETING_NO_WORDS;
  return [...filled.length
    ? ["The form, as the client filled it:", ...filled] : [],
  ...said.length ? ["The client's messages:", ...said] : []].join("\n");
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
  of: string): Promise<string> =>
  told(store, client, `brief of ${of} unread`, async () => {
    const brief = await marketingBriefOnFile(store, client, of);
    if (brief === null) {
      throw new Error(`${of} has no signed brief on record`);
    }
    return brief;
  });

/** The ruler's view of a job whose work is `work` (with its versions).
 * `held` is the confirmed brief where the order itself keeps it. */
export async function marketingJobSeen(store: Store, client: string,
  job: string, work: string, held?: object, form?: object) {
  return { brief: held ? JSON.stringify(held)
    : await marketingSignedBrief(store, client, job),
    client: await marketingClientWords(store, client, form), work };
}
