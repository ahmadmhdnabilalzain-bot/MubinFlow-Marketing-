// What the ruling manager reads of a client's job besides the talk and
// the work (engine MarketingSeen), from the store. Where the store holds
// none, this refuses aloud: nothing stands in for the client.
import { HELD_TO } from "../../../../../tools/lib/held-to.mjs";
import type { MarketingPorts } from "../ports";
import { marketingHeldAlarm } from "./talks-held";

type Store = MarketingPorts["store"];
type Said = { from: string; text: string; at: string };
const CHATS = ["intake-chat", "adjust-chat", "concept-chat",
  "scene-chat"] as const;

/** Every message the client wrote, in every chat. */
async function chatted(store: Store, client: string): Promise<string[]> {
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
  return said.sort((a, b) => a.at.localeCompare(b.at)).map((t) => t.text);
}

/** One row for the client's missing words: answered with them still
 * missing, it opens again and says how often it was answered. */
async function missing(store: Store, client: string) {
  const subject = `no words of client ${client}`;
  const got = await store.get(client, "alarm", `talk-held/${subject}`);
  const times = !got.ok ? 0 : [...got.record.history ?? [], got.record]
    .filter((x) => x.answer).length;
  return { subject, note: times
    ? ` Answered ${times} time(s), and they are still missing.` : "" };
}

/** The client's own words, whole: what they typed in a form, question
 * beside answer, and every chat message, oldest first. */
export async function marketingClientWords(store: Store, client: string,
  form: object = {}): Promise<string> {
  const filled = Object.entries(form).map(([q, a]) =>
    `${q}: ${typeof a === "string" ? a : JSON.stringify(a)}`);
  const said = await chatted(store, client);
  if (!filled.length && !said.length) {
    const { subject, note } = await missing(store, client);
    const why = `client ${client} has no form answers and no chat message `
      + "on record: the account manager must get the client's words "
      + `before this is ruled${note}`;
    // the next pass reads the store again: this shelf keeps the answer
    if (!await marketingHeldAlarm(store, client, subject,
      `no words of client ${client}`, why, new Date().toISOString(),
      "client-words", HELD_TO)) {
      throw new Error(`no alarm could be raised: ${why}`);
    }
    throw new Error(why);
  }
  return [...filled.length
    ? ["The form, as the client filled it:", ...filled] : [],
  ...said.length ? ["The client's messages:", ...said] : []].join("\n");
}

/** The newest version of the job's brief the client signed, whole. `of`
 * is the job's number, or the order the job was opened for. */
export async function marketingSignedBrief(store: Store, client: string,
  of: string): Promise<string> {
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
  if (!signed) throw new Error(`${of} has no signed brief on record`);
  return JSON.stringify(signed.body);
}

/** The ruler's view of a job whose work is `work` (with its versions).
 * `held` is the confirmed brief where the order itself keeps it. */
export async function marketingJobSeen(store: Store, client: string,
  job: string, work: string, held?: object, form?: object) {
  return { brief: held ? JSON.stringify(held)
    : await marketingSignedBrief(store, client, job),
    client: await marketingClientWords(store, client, form), work };
}
