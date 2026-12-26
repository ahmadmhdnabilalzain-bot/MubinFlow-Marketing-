// A support entry is one matter on all its rows: a declared answer on any
// of them counts, whatever state the matter is in. A declared do-not-send
// ends it: nothing more is asked and nothing of it is queued.
import type {
  MarketingAlarm, MarketingSupportEntry,
} from "@payroll/contract";
import type { MarketingStore } from "../ports/store";
import { marketingKeyedId } from "./common";
import { marketingAlarmTalkId } from "./talks-alarm";
import { marketingAlarmStepKey } from "./orchestrator-figures";
import { marketingKeyOf } from "./support-row";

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

/** An answer that says nothing more goes to the client. */
export const marketingSupportNo = (d?: MarketingSupportDeclared) =>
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
  const keys = (await marketingSupportRows(env.store, e))
    .map((x) => marketingAlarmStepKey(x.record));
  const steps = await env.store.list(e.client, "task", (x) =>
    x.state === "queued" && keys.some((k) => marketingKeyOf(k, x.key)));
  if (!steps.ok || !await withdraw(env.store, e.client,
    steps.records.map((x) => x.record.id))) return false;
  const t = await env.store.get(e.client, "consult",
    marketingSupportTalkId(e));
  if (!t.ok) return t.code === "not-found";
  if (!await withdraw(env.store, e.client,
    [t.record.askerTask, t.record.consultTask])) return false;
  if (t.record.state === "confirmed") return true;
  const why = `The matter is over: ${said.words}`;
  return (await env.store.replace(e.client, "consult", { ...t.record,
    state: "confirmed", answer: t.record.answer ?? why,
    answeredAt: t.record.answeredAt ?? at, turns: [...t.record.turns,
      { by: said.by, kind: "confirm", text: why, at }] }, t.version)).ok;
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
