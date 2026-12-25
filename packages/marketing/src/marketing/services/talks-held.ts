// A talk whose seat has nothing to say holds its order, and the account
// manager is told: one alarm for each talk, raised once.
import { MarketingAlarm } from "@payroll/contract";
import {
  marketingAlarmWords, marketingAnswerBy, marketingTalkNeedsPerson,
  type MarketingTalk,
} from "@payroll/engine/marketing";
import type { MarketingStore } from "../ports/store";
import { marketingToldCut } from "./told-cut";

/** `subject` names the matter; `figures` states what happened. True
 * when the alarm stands. */
export async function marketingTalkHeldAlarm(store: MarketingStore,
  client: string, subject: string, figures: string, at: string):
  Promise<boolean> {
  const named = marketingToldCut(subject, 80);
  const alarm = MarketingAlarm.parse({ client,
    kind: "talk-held", subject: named, raisedAt: at,
    answerBy: marketingAnswerBy(at),
    figures: marketingToldCut(figures, 400),
    clientWords: marketingAlarmWords("talk-held", named),
    owner: "account-manager" });
  const w = await store.create(client, "alarm", alarm);
  return w.ok || w.code === "exists";
}

/** Every talk of `talks` that waits for a person, told once each. */
export async function marketingTalksHeldTold(store: MarketingStore,
  client: string, talks: readonly MarketingTalk[], what: string,
  at: string): Promise<void> {
  for (const t of talks.filter(marketingTalkNeedsPerson)) {
    const why = `${what}: ${t.asker} with ${t.to} is held`;
    if (!await marketingTalkHeldAlarm(store, client, `talk ${t.id}`, why,
      at)) throw new Error(`no alarm could be raised on talk ${t.id}`);
  }
}
