// The talk turns that run while the client is unpaid (LEDGER 4ez's
// exception), for talks of the intake chat, which itself runs before
// payment: the ruling and confirmations of the watch's and reviewer's
// talks, and every turn of a question the chat agent asked a colleague
// (5dp). Channels and seats are written here: no record widens them.
// Such a task is shown the talk tools only (the loop below).
import { marketingTalkRuler, marketingTalkWaits }
  from "@payroll/engine/marketing";
import type { MarketingStore } from "../ports";

/** The step of a talk turn; runner: its own short tool list. */
export const MARKETING_TALK_TURN_STEP = "loop-talk-turn";
const CHANNELS = ["intake-watch", "intake-review"];
const OPENER = "account-manager", ANSWERER = "client-onboarding";

/** The seat that holds the chat, and the mark its questions carry. */
export const MARKETING_CHAT_SEAT = ANSWERER;
export const MARKETING_CHAT_ASK = "chat-ask-";

type Of = { id?: string | undefined; channel?: string | undefined;
  asker: string; to: string };
const asked = (t: Of) => t.channel === "consult" && t.asker === ANSWERER
  && t.id?.startsWith(MARKETING_CHAT_ASK) === true;

export const marketingIntakeTalk = (t: Of): boolean => asked(t)
  || (CHANNELS.includes(t.channel ?? "") && t.asker === OPENER
    && t.to === ANSWERER);

/** May this task run although its period is not paid? Only the stored
 * task of a turn the talk waits for, after the talk has gone up. */
export async function marketingFreeTalkTurn(store: MarketingStore,
  client: string, task: string): Promise<boolean> {
  const got = await store.get(client, "task", task);
  if (!got.ok || got.record.step !== MARKETING_TALK_TURN_STEP) return false;
  const t = got.record;
  const l = await store.list(client, "consult", (c) => c.id === t.key);
  const c = l.ok ? l.records[0]?.record : undefined;
  if (!c || !marketingIntakeTalk(c) || c.state === "confirmed"
    || (!asked(c)
      && c.ruler !== marketingTalkRuler(OPENER, ANSWERER))) return false;
  const who = marketingTalkWaits(c as never) as readonly string[];
  // the one task the talk records for that side; a stale one stays held
  return who.includes(t.agent)
    && t.id === (t.agent === c.asker ? c.askerTask : c.consultTask);
}
