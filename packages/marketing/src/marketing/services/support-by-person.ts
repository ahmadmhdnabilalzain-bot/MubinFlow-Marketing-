// A pass talk that lies on the client's record alone (a strict folder with
// no job) has no task a seat could run: the account manager's answer to
// its alarm is the pass, and the reply reaches the client's own chat.
import type {
  MarketingSupportEntry, MarketingSupportReply,
} from "@payroll/contract";
import {
  marketingTalkConfirm, type MarketingTalk,
} from "@payroll/engine/marketing";
import type { MarketingStore } from "../ports/store";
import { marketingSupportQueue } from "./support-release";
import { marketingSupportHeld } from "./support-reask";
import {
  marketingSupportSaidBy, type MarketingSupportWords,
} from "./support-words";

type Env = { store: MarketingStore; now: () => string };

export type MarketingSupportRelease = {
  read: (t: MarketingTalk) => MarketingSupportWords | null;
  record: (env: Env, e: MarketingSupportEntry,
    prior: readonly MarketingSupportReply[], t: MarketingTalk,
    w: MarketingSupportWords) => Promise<MarketingSupportReply | null>;
  closed: (env: Env, client: string, talk: string) => Promise<boolean>;
};

/** True where nothing is left to do now. The person's own reply goes, or
 * the drafted line where they say to send it; else the matter stays held
 * and is asked about again. */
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
  const may = marketingSupportSaidBy(said.words);
  const w = may === "send" ? how.read(t) : may;
  if (w === null) {
    return marketingSupportHeld(env.store, e, t.to, env.now(), may === null
      ? "the answer did not say to send it; nothing is sent"
      : "there is no reply in both languages to send");
  }
  const r = await how.record(env, e, prior, t, w);
  if (!r?.passed || !await marketingSupportQueue(env, e, r.message!,
    { en: r.passed.en, ar: r.passed.ar })) return false;
  // their own answer confirms, where the talk waits for them
  const done = marketingTalkConfirm(t, said.by, said.words, env.now());
  if (!done.ok) return true;
  const put = await env.store.replace(e.client, "consult", done.talk,
    version);
  return put.ok;
}
