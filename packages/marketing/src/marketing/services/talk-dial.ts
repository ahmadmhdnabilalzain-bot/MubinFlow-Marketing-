// The one way a seat is called for a talk held in the store: due by the
// engine's clock, its record filed right before the ask, asked once, and
// the record ended answered, silent or failed. A talk turn cannot be run
// without the call made here.
import {
  marketingTalkCalled, marketingTalkCallEnded, marketingTalkCalls,
  marketingTalkDueAt, marketingTalkNotYet, marketingTalkUnheard,
  type MarketingTalk,
} from "@payroll/engine/marketing";
import type { MarketingTask } from "@payroll/contract";
import type { MarketingStoreOps } from "../ports/store";
import { marketingTalksOwed, marketingTalkTask } from "./talks-unclosed";

declare const DIALLED: unique symbol;
type Agent = MarketingTalk["asker"];

/** A call that is on file and may now be made. */
export type MarketingTalkCall = { client: string; who: Agent; at: string;
  talks: readonly string[]; [DIALLED]: true };

/** What a task may do now: make its call, wait for its time, or run as
 * any task where no talk waits on it. */
export type MarketingTalkDialled = MarketingTalkCall | "wait" | "free";

const due = (t: MarketingTalk, who: Agent, at: string) => {
  const when = marketingTalkDueAt(t, who);
  return when !== undefined && !marketingTalkNotYet(t, who, at);
};

async function file(store: MarketingStoreOps, client: string, id: string,
  who: Agent, at: string): Promise<boolean> {
  const got = await store.get(client, "consult", id);
  if (!got.ok) return false;
  const t = got.record as MarketingTalk;
  if (!due(t, who, at)) return false;
  const w = await store.replace(client, "consult", marketingTalkCalled(t,
    who, who === t.ruler ? "ruling" : "yes", at), got.version);
  return w.ok;
}

/** Files the call of `who` on each of `ids` that is due at `at`. */
export async function marketingTalkDial(store: MarketingStoreOps,
  client: string, ids: readonly string[], who: Agent, at: string):
  Promise<MarketingTalkCall | "wait"> {
  const talks: string[] = [];
  for (const id of ids) {
    if (await file(store, client, id, who, at)) talks.push(id);
  }
  return talks.length
    ? { client, who, at, talks } as unknown as MarketingTalkCall : "wait";
}

/** The call a task's run is: none for a task no talk waits on. */
export async function marketingTalkTaskDial(store: MarketingStoreOps,
  task: MarketingTask, at: string): Promise<MarketingTalkDialled> {
  if (!marketingTalkTask(task)) return "free";
  const owed = await marketingTalksOwed(store, task);
  if (owed === null) return "wait";
  return owed.length ? marketingTalkDial(store, task.client,
    owed.map((t) => t.id), task.agent, at) : "free";
}

/** Ends each call of `who` that the run left open: silent where the seat
 * ran and filed nothing, failed where it did not run through. */
export async function marketingTalkHangUp(store: MarketingStoreOps,
  client: string, ids: readonly string[], who: Agent,
  how: "silent" | "failed", at: string): Promise<void> {
  for (const id of ids) {
    const got = await store.get(client, "consult", id);
    if (!got.ok) continue;
    const t = got.record as MarketingTalk;
    const last = marketingTalkCalls(t).filter((c) => c.by === who).at(-1);
    if (!last || last.end !== undefined) continue;
    const ended = marketingTalkCallEnded(how === "silent"
      ? marketingTalkUnheard(t, who, at) : t, who, how);
    const w = await store.replace(client, "consult", ended, got.version);
    if (!w.ok) console.error(`talk ${id}: ${w.message}`);
  }
}
