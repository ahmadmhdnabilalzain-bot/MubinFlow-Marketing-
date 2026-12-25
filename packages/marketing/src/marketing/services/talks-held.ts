// A talk whose seat has nothing to say holds its order, and the account
// manager is told: one alarm for each talk, raised once.
import { MarketingAlarm } from "@payroll/contract";
import {
  marketingAlarmWords, marketingAnswerBy,
} from "@payroll/engine/marketing";
import type { MarketingStore } from "../ports/store";
import { marketingToldCut } from "./told-cut";

/** `subject` names the matter; `figures` states what happened. True
 * when the alarm stands. */
export async function marketingTalkHeldAlarm(store: MarketingStore,
  client: string, subject: string, figures: string, at: string):
  Promise<boolean> {
  const alarm = MarketingAlarm.parse({ client,
    kind: "talk-held", subject: subject.slice(0, 80), raisedAt: at,
    answerBy: marketingAnswerBy(at),
    figures: marketingToldCut(figures, 400),
    clientWords: marketingAlarmWords("talk-held", subject.slice(0, 80)),
    owner: "account-manager" });
  const w = await store.create(client, "alarm", alarm);
  return w.ok || w.code === "exists";
}
