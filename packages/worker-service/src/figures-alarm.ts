// Raising an alarm once, and sending an unanswered one up.
import {
  marketingAlarmKey, type MarketingAlarmKind,
} from "@payroll/contract";
import {
  marketingAlarmsToEscalate, marketingAlarmWords, marketingAnswerBy,
} from "@payroll/engine/marketing";
import {
  marketingAlarmUp, marketingAnswerAlarm, marketingToldCut,
} from "@payroll/marketing/marketing";
import type { FigureDeps } from "./figures-deps";
import { createOnce, upsert } from "./figures-store";

/** Raises the alarm for a kind and subject; a second call for the same
 * pair does nothing. Says whether it was raised now. */
export async function raiseAlarm(d: FigureDeps, client: string,
  kind: MarketingAlarmKind, subject: string, figures: string,
  what: string, jobNumber?: string): Promise<boolean> {
  const at = await d.now();
  return createOnce(d.store, client, "alarm", { client, kind, subject,
    ...(jobNumber === undefined ? {} : { jobNumber }),
    raisedAt: at, answerBy: marketingAnswerBy(at),
    figures: marketingToldCut(figures, 400),
    clientWords: marketingToldCut(marketingAlarmWords(kind, what), 400),
    owner: "account-manager" });
}

/** The account manager's answer: an action or a reason. */
export async function answerAlarm(d: FigureDeps, client: string,
  kind: MarketingAlarmKind, subject: string,
  a: { kind: "action" | "reason"; words: string }): Promise<boolean> {
  if (a.words.trim().length < 10) return false;
  const r = await marketingAnswerAlarm(d.store, client, kind, subject,
    await d.now(), "account-manager", { ...a, words: a.words.trim() });
  return r.ok;
}

/** Sends each unanswered alarm past its time to the operations manager,
 * once, as a talk; a talk a crash lost is made here too. Returns how
 * many it sent up. */
export async function escalateAlarms(d: FigureDeps, client: string):
  Promise<number> {
  const all = await d.store.list(client, "alarm");
  if (!all.ok) return 0;
  const now = await d.now();
  let n = 0;
  const records = all.records.map((r) => r.record);
  for (const a of marketingAlarmsToEscalate(records, now)) {
    const r = await upsert(d.store, client, "alarm",
      marketingAlarmKey(a), { ...a, escalatedAt: now,
        escalatedTo: "operations-manager" });
    if (r.ok) n += 1;
    if (r.ok) await marketingAlarmUp(d.store, a, now);
  }
  for (const a of records) {
    if (a.escalatedAt !== undefined && a.answer === undefined) {
      await marketingAlarmUp(d.store, a, now);
    }
  }
  return n;
}
