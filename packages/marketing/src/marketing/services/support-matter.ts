// A support entry is one matter on all its rows: a declared answer on any
// of them counts, whatever state the matter is in. A declared do-not-send
// ends it: nothing more is asked and nothing of it is queued.
import type {
  MarketingAlarm, MarketingSupportEntry,
} from "@payroll/contract";
import type { MarketingStore } from "../ports/store";
import { marketingKeyedId } from "./common";

/** The rows of a matter: its silence's and its talk's. */
export async function marketingSupportRows(store: MarketingStore,
  e: MarketingSupportEntry) {
  const talk = marketingKeyedId("talk-support", e.client, e.id);
  const names = [`support ${e.id}`, `talk ${talk}`];
  const l = await store.list(e.client, "alarm", (a) =>
    a.kind === "talk-held" && names.some((n) =>
      a.subject === n || a.subject.startsWith(`${n} #`)));
  if (!l.ok) throw new Error(l.message);
  return l.records;
}

export type MarketingSupportDeclared =
  NonNullable<MarketingAlarm["answer"]> & { silent: boolean };

/** The latest declared answer of the matter; `silent` where it was given
 * on the row of a silence. */
export async function marketingSupportDeclared(store: MarketingStore,
  e: MarketingSupportEntry):
  Promise<MarketingSupportDeclared | undefined> {
  return (await marketingSupportRows(store, e))
    .flatMap(({ record: a }) => a.answer?.reply
      ? [{ ...a.answer, silent: a.subject.startsWith("support ") }] : [])
    .sort((a, b) => a.at.localeCompare(b.at)).at(-1);
}

/** True where the matter was declared not to be sent. */
export const marketingSupportStopped = async (store: MarketingStore,
  e: MarketingSupportEntry) =>
  (await marketingSupportDeclared(store, e))?.reply?.do === "do-not-send";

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
