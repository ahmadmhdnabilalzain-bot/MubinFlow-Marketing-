// A pass talk that lies on the client's record alone (a strict folder with
// no job) has no task a seat could run: a declared answer on its alarm is
// the pass. No words are read as a yes, and the writer passes nothing.
import type {
  MarketingAlarm, MarketingSupportEntry, MarketingSupportReply,
} from "@payroll/contract";
import {
  marketingTalkConfirm, type MarketingTalk,
} from "@payroll/engine/marketing";
import type { MarketingStore } from "../ports/store";
import { marketingSupportQueue } from "./support-release";
import { marketingSupportHeld } from "./support-reask";
import { marketingSupportEnd } from "./support-matter";
import {
  marketingSupportDoor, marketingSupportHash, marketingSupportRead,
  marketingSupportSay, type MarketingSupportWords,
} from "./support-words";

type Env = { store: MarketingStore; now: () => string };

export type MarketingSupportRelease = {
  read: (t: MarketingTalk) => MarketingSupportWords | null;
  record: (env: Env, e: MarketingSupportEntry,
    prior: readonly MarketingSupportReply[], t: MarketingTalk,
    w: MarketingSupportWords) => Promise<MarketingSupportReply | null>;
  closed: (env: Env, client: string, talk: string) => Promise<boolean>;
};

type Said = NonNullable<MarketingAlarm["answer"]>;

/** The words this answer lets out, or why nothing leaves. */
function letOut(t: MarketingTalk, said: Said,
  draft: MarketingSupportWords | null):
  { send: MarketingSupportWords } | { why: string; waits?: true } {
  if (said.by === t.to) return { why: "nobody passes their own words" };
  const r = said.reply;
  if (!r) return { why: "the answer did not declare what to do" };
  if (r.do === "own-reply") {
    // the line about management stays where the draft carried it
    const kept = marketingSupportDoor(t, said.words);
    const own = kept === null ? null : marketingSupportRead(kept);
    return own ? { send: own }
      : { why: "the own reply is not in both languages" };
  }
  if (r.do === "send-draft") {
    return draft && r.print === marketingSupportHash(draft)
      ? { send: draft } : { why: "the yes is not to the draft that waits" };
  }
  return r.do === "do-not-send"
    ? { why: "the client waits for an answer", waits: true }
    : { why: "a changed draft waits for its yes" };
}

/** True where the answer's words still wait for the writer: a change. */
const asksChange = (t: MarketingTalk, said: Said) =>
  said.reply?.do === "change" && said.by !== t.to
  && t.turns.at(-1)?.kind === "ask" && t.turns.at(-1)?.by === said.by;

/** True where nothing is left to do now. The draft goes on an express yes
 * to it, or the person's own declared reply; a change is put to the
 * writer; anything else stays held on a new row. */
export async function marketingSupportByPerson(env: Env,
  e: MarketingSupportEntry, prior: readonly MarketingSupportReply[],
  t: MarketingTalk, version: number, how: MarketingSupportRelease):
  Promise<boolean> {
  for (const id of [t.askerTask, t.consultTask]) {
    const task = await env.store.get(e.client, "task", id);
    // a seat can be run for it: its own pass is awaited
    if (task.ok || task.code !== "not-found") return task.ok;
  }
  // the answer releases the hold, whose name then counts one more
  const alarms = await env.store.list(e.client, "alarm", (a) =>
    a.kind === "talk-held" && a.subject.startsWith(`talk ${t.id}`)
    && a.answer !== undefined);
  if (!alarms.ok) return false;
  const said = alarms.records.map((x) => x.record.answer!)
    .sort((a, b) => a.at.localeCompare(b.at)).at(-1);
  if (!said) return true;
  const told = await env.store.get(e.client, "owner-answer", `oa-${e.id}`);
  if (told.ok) return how.closed(env, e.client, t.id);
  if (told.code !== "not-found") return false;
  // the writer's turn: the clock asks it, unless a person answers himself
  if (t.state === "open" && said.reply?.do !== "own-reply"
    && !asksChange(t, said)) return true;
  if (asksChange(t, said)) {
    // open again: the next pass puts the words to the writer
    const open = await env.store.replace(e.client, "consult",
      { ...t, state: "open" }, version);
    return open.ok;
  }
  const may = letOut(t, said, how.read(t));
  if ("why" in may) {
    return marketingSupportHeld(env.store, e, t.to, env.now(), may.why,
      may.waits);
  }
  // who passed it is who read it, whoever was first to be asked
  const read = { ...t, asker: said.by as MarketingTalk["asker"] };
  const answered = read.state === "answered" ? read : { ...read,
    state: "answered" as const, answer: marketingSupportSay(may.send),
    answeredAt: env.now() };
  // the confirmation is made before anything is queued: a yes that cannot
  // confirm sends nothing, and the row is held for a person
  const done = marketingTalkConfirm(answered, said.by, said.words,
    env.now());
  if (!done.ok) {
    return marketingSupportHeld(env.store, e, t.to, env.now(), done.why);
  }
  const r = await how.record(env, e, prior, read, may.send);
  if (!r?.passed || !await marketingSupportQueue(env, e, r.message!,
    { en: r.passed.en, ar: r.passed.ar })) return false;
  const put = await env.store.replace(e.client, "consult", done.talk,
    version);
  if (!put.ok || !await how.closed(env, e.client, t.id)) return false;
  // an own reply ends the matter: what waits on its rows is withdrawn
  return said.reply?.do !== "own-reply" || marketingSupportEnd(env, e,
    { ...said, silent: false, drafted: false });
}
