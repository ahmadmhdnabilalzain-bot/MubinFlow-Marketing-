// What a signed-in client wrote to support: their answer to a question a
// senior seat asked them (LEDGER 4er). With two questions open, a reader
// matches the answer by meaning; when it cannot tell, the client is asked
// which one, and the answer is given to neither.
import {
  queueClientMessage, queuedMessages, quoted, type ServiceRecords,
} from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";
import { readerOf } from "./model-ask";
import { serviceHost } from "./service-host";

export type Match = (answer: string, questions: string[]) =>
  Promise<number | null>;
type Entry = { id: string; at: string; message: string };
type Kept = { about: string };
const MATCHES = "answer-match";

const SYSTEM = "A client was asked several questions and wrote one "
  + "message. Which question does it answer? Reply with the number only, "
  + "or unclear.";

export const modelMatch = (env: Record<string, string | undefined>,
  client: string): Match => async (answer, questions) => {
  const opts = { job: `INT-answers-${client}`, service: "website" };
  const read = await readerOf(env, opts);
  if (!read) throw new Error("no reader to match the answer");
  const got = (await read({ role: "account-manager", system: SYSTEM,
    task: JSON.stringify({ answer, questions: questions.map((q, i) =>
      `${i + 1}. ${q}`) }) })).trim();
  const n = /^\d+$/.test(got) ? Number(got) - 1 : -1;
  return n >= 0 && n < questions.length ? n : null;
};

/** Each entry with `about`: the question it answers, "" when it is not
 * clear which. An entry with no open question carries none. */
export async function matched<T extends Entry>(records: ServiceRecords,
  client: string, entries: T[], match: Match,
  askWhich: (entry: T, questions: string[]) => Promise<void>) {
  const asked = (await queuedMessages(records, client))
    .filter((m) => m.kind === "question");
  const done = new Set<string>(), out: (T & { about?: string })[] = [];
  for (const e of [...entries].sort((a, b) => a.at.localeCompare(b.at))) {
    const key = `${client}/${e.id}`;
    const had = await records.get<Kept>(MATCHES, key);
    const open = asked.filter((q) => q.at < e.at && !done.has(q.en))
      .map((q) => q.en);
    let about = had?.about;
    if (about === undefined && open.length > 0) {
      const n = open.length === 1 ? 0 : await match(e.message, open);
      about = n === null ? "" : open[n]!;
      if (n === null) await askWhich(e, open);
      await records.put(MATCHES, key, { about });
    }
    if (about) done.add(about);
    out.push(about === undefined ? e : { ...e, about });
  }
  return out;
}

export const clientWords = (h: ProdHost,
  env: Record<string, string | undefined> = process.env) =>
  async (client: string) => {
    const l = await h.ports.store.list(client, "support-entry", (r) =>
      r.signedIn && r.topic !== "complaint" && r.topic !== "payment");
    if (!l.ok) throw new Error(`the client's words: ${l.message}`);
    const records = pgRecords(h.db, h.time.iso);
    return matched(records, client, l.records.map((x) => x.record),
      modelMatch(env, client), async (e, questions) => {
        const list = questions.map(quoted).join(" / ");
        await queueClientMessage({ host: serviceHost(h), records }, {
          client, key: `which/${e.id}`, kind: "which-question",
          at: h.time.iso(),
          en: "We asked you more than one thing and could not tell which "
            + `you answered. Please say which: ${list}`,
          ar: "طرحنا عليكم أكثر من سؤال ولم يتبين لنا أيها تقصدون. "
            + `يرجى تحديد السؤال: ${list}` });
      });
  };
