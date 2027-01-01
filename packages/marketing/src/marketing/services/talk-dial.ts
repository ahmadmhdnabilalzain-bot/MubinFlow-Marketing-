// The one way a seat is called for a talk held in the store: due by the
// engine's clock, its record filed right before the ask, asked once, and
// the record ended answered, silent or failed. A talk turn cannot be run
// without the call made here.
import {
  marketingTalkCalled, marketingTalkCallEnded, marketingTalkCalls,
  marketingTalkDueAt, marketingTalkNothing, marketingTalkNotYet,
  marketingTalkSentBack, marketingTalkUnheard,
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

/** True where the talk waits for an answer of `who`, not its yes. */
export function marketingTalkAnswers(t: MarketingTalk, who: string) {
  const since = t.turns.slice(t.cancelled?.after ?? 0).map((x) => x.kind);
  return t.state === "open" || (who === t.ruler
    && since.lastIndexOf("again") >= since.lastIndexOf("ruling"));
}

/** `t` with the silence of `who` on it, and with what it said where the
 * run filed nothing else for this call. */
function quiet(t: MarketingTalk, who: Agent, seen: number, at: string,
  words?: string) {
  if (!words?.trim()
    || t.turns.slice(seen).some((x) => marketingTalkNothing(x, who))) {
    return marketingTalkUnheard(t, who, at);
  }
  const tool = marketingTalkAnswers(t, who)
    ? "consult_answer" : "talk_close";
  return marketingTalkSentBack(t, who,
    [`Words alone file nothing: file it with \`${tool}\`.`], at, words);
}

/** Ends each call of `who` that the run left open: silent where the seat
 * ran through and filed nothing, failed where the run did not end done. */
export async function marketingTalkHangUp(store: MarketingStoreOps,
  client: string, ids: readonly string[], who: Agent,
  how: "silent" | "failed", at: string, words?: string): Promise<void> {
  for (const id of ids) {
    const got = await store.get(client, "consult", id);
    if (!got.ok) continue;
    const t = got.record as MarketingTalk;
    const last = marketingTalkCalls(t).filter((c) => c.by === who).at(-1);
    if (!last || last.end !== undefined) continue;
    const ended = marketingTalkCallEnded(how === "silent"
      ? quiet(t, who, last.seen, at, words) : t, who, how);
    const w = await store.replace(client, "consult", ended, got.version);
    if (!w.ok) console.error(`talk ${id}: ${w.message}`);
  }
}
