// A support entry is one matter on all its rows: a declared answer on any
// of them counts, whatever state the matter is in. A declared do-not-send
// ends it: nothing more is asked and nothing of it is queued.
import type {
  MarketingAlarm, MarketingSupportEntry,
} from "@payroll/contract";
import {
  marketingTalkConfirm, type MarketingTalk,
} from "@payroll/engine/marketing";
import type { MarketingStore } from "../ports/store";
import { marketingKeyedId } from "./common";
import { marketingAlarmTalkId } from "./talks-alarm";
import { marketingAlarmOfStep } from "./orchestrator-figures";
import { marketingTalkReleased } from "./talks-held";
import { marketingAnswerUnsaid } from "./intake-watch-sent";

export const marketingSupportTalkId = (e: MarketingSupportEntry) =>
  marketingKeyedId("talk-support", e.client, e.id);

/** The rows of a matter: its talk's, one a hold. */
export async function marketingSupportRows(store: MarketingStore,
  e: MarketingSupportEntry) {
  const talk = marketingSupportTalkId(e);
  const names = [`talk ${talk}`];
  const l = await store.list(e.client, "alarm", (a) =>
    a.kind === "talk-held" && names.some((n) =>
      a.subject === n || a.subject.startsWith(`${n} #`)));
  if (!l.ok) throw new Error(l.message);
  return l.records;
}

export type MarketingSupportDeclared = NonNullable<
  MarketingAlarm["answer"]> & { silent: boolean; drafted: boolean };

/** The latest declared answer of the matter; `silent` where it was given
 * on a row that shows no draft. */
export async function marketingSupportDeclared(store: MarketingStore,
  e: MarketingSupportEntry):
  Promise<MarketingSupportDeclared | undefined> {
  return (await marketingSupportRows(store, e))
    .flatMap(({ record: a }) => a.answer?.reply
      ? [{ ...a.answer, silent: !a.draft && !a.waits,
        drafted: a.draft !== undefined }] : [])
    .sort((a, b) => a.at.localeCompare(b.at)).at(-1);
}

/** A send-like answer stored with words that say nothing is taken off
 * its row, which is asked again; the words are kept as a note. */
export async function marketingSupportUnsay(store: MarketingStore,
  e: MarketingSupportEntry): Promise<boolean> {
  for (const { record, version } of await marketingSupportRows(store, e)) {
    const a = record.answer;
    if (record.closedAt !== undefined || !a
      || !["send-draft", "own-reply", "change"].includes(a.reply?.do ?? "")
      || !marketingAnswerUnsaid(a.words)) continue;
    const { answer: _gone, ...row } = record;
    const w = await store.replace(e.client, "alarm", { ...row, noted:
      [...row.noted ?? [], { by: a.by, at: a.at, words: a.words }] },
    version);
    if (!w.ok) return false;
  }
  return true;
}

/** Releases the talk of a row whose answer is on it and whose release
 * never ran. */
export async function marketingSupportFinish(store: MarketingStore,
  e: MarketingSupportEntry): Promise<boolean> {
  const t = await store.get(e.client, "consult",
    marketingSupportTalkId(e));
  if (!t.ok) return t.code === "not-found";
  const next = await marketingTalkReleased(store, e.client, t.record);
  if (next.turns.length === t.record.turns.length) return true;
  return (await store.replace(e.client, "consult", next, t.version)).ok;
}

/** An answer that says nothing more goes to the client. */
export const marketingSupportNo = (
  d?: Pick<MarketingSupportDeclared, "reply">) =>
  d?.reply?.do === "do-not-send" || d?.reply?.do === "no-answer-needed";

/** True where the matter was declared not to be sent. */
export const marketingSupportStopped = async (store: MarketingStore,
  e: MarketingSupportEntry) =>
  marketingSupportNo(await marketingSupportDeclared(store, e));

/** Withdraws the queued consults of the given ids. */
async function withdraw(store: MarketingStore, client: string,
  ids: readonly string[]) {
  for (const id of ids) {
    const t = await store.get(client, "task", id);
    if (!t.ok || t.record.state !== "queued") continue;
    const w = await store.replace(client, "task",
      { ...t.record, state: "cancelled" }, t.version);
    if (!w.ok) return false;
  }
  return true;
}

/** The matter is over for good: its rows, its talk and whatever they
 * started end with it, with the reason said. */
export async function marketingSupportEnd(env: { store: MarketingStore;
  now: () => string }, e: MarketingSupportEntry,
  said: MarketingSupportDeclared): Promise<boolean> {
  const at = env.now();
  for (const { record, version } of
    await marketingSupportRows(env.store, e)) {
    const up = await env.store.get(e.client, "consult",
      marketingAlarmTalkId(e.client, record));
    if (up.ok && !await withdraw(env.store, e.client,
      [up.record.askerTask, up.record.consultTask])) return false;
    if (record.closedAt !== undefined || record.answer !== undefined) {
      continue;
    }
    const w = await env.store.replace(e.client, "alarm",
      { ...record, closedAt: at }, version);
    if (!w.ok) return false;
  }
  // and the step each row placed, where it has not run
  const rows = (await marketingSupportRows(env.store, e))
    .map((x) => x.record);
  const steps = await env.store.list(e.client, "task", (x) =>
    x.state === "queued" && marketingAlarmOfStep(rows, x.key) !== undefined);
  if (!steps.ok || !await withdraw(env.store, e.client,
    steps.records.map((x) => x.record.id))) return false;
  const t = await env.store.get(e.client, "consult",
    marketingSupportTalkId(e));
  if (!t.ok) return t.code === "not-found";
  if (!await withdraw(env.store, e.client,
    [t.record.askerTask, t.record.consultTask])) return false;
  if (t.record.state === "confirmed") return true;
  // closed by the engine's own move, on the words of who ended it
  const read = { ...t.record, state: "answered" as const,
    asker: said.by as MarketingTalk["asker"],
    answer: t.record.answer ?? said.words,
    answeredAt: t.record.answeredAt ?? at };
  const done = marketingTalkConfirm(read, said.by, said.words, at);
  if (!done.ok) return false;
  return (await env.store.replace(e.client, "consult", done.talk,
    t.version)).ok;
}

/** Closes every open row of a matter that has ended; a row that waits
 * for the client's answer stays. */
export async function marketingSupportClose(env: { store: MarketingStore;
  now: () => string }, e: MarketingSupportEntry): Promise<boolean> {
  for (const { record, version } of
    await marketingSupportRows(env.store, e)) {
    if (record.closedAt !== undefined || record.answer !== undefined
      || record.waits) continue;
    const w = await env.store.replace(e.client, "alarm",
      { ...record, closedAt: env.now() }, version);
    if (!w.ok) return false;
  }
  return true;
}
