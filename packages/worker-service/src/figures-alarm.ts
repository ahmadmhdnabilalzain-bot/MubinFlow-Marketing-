// Raising an alarm once, and sending an unanswered one up.
import {
  marketingAlarmKey, type MarketingAlarmKind,
} from "@payroll/contract";
import {
  marketingAlarmsToEscalate, marketingAlarmWords, marketingAnswerBy,
} from "@payroll/engine/marketing";
import type { FigureDeps } from "./figures-deps";
import { createOnce, upsert } from "./figures-store";

/** Raises the alarm for a kind and subject; a second call for the same
 * pair does nothing. Says whether it was raised now. */
export async function raiseAlarm(d: FigureDeps, client: string,
  kind: MarketingAlarmKind, subject: string, figures: string,
  what: string): Promise<boolean> {
  const at = await d.now();
  return createOnce(d.store, client, "alarm", { client, kind, subject,
    raisedAt: at, answerBy: marketingAnswerBy(at),
    figures: figures.slice(0, 400),
    clientWords: marketingAlarmWords(kind, what).slice(0, 400),
    owner: "account-manager" });
}

/** The account manager's answer: an action or a reason. */
export async function answerAlarm(d: FigureDeps, client: string,
  kind: MarketingAlarmKind, subject: string,
  a: { kind: "action" | "reason"; words: string }): Promise<boolean> {
  const key = marketingAlarmKey({ kind, subject });
  const at = await d.store.get(client, "alarm", key);
  if (!at.ok || at.record.answer !== undefined) return false;
  const words = a.words.trim();
  if (words.length < 10) return false;
  return (await upsert(d.store, client, "alarm", key, { ...at.record,
    answer: { by: "account-manager", at: await d.now(), kind: a.kind,
      words: words.slice(0, 600) } })).ok;
}

/** Sends each unanswered alarm past its time to the operations manager,
 * once. Returns how many it sent up. */
export async function escalateAlarms(d: FigureDeps, client: string):
  Promise<number> {
  const all = await d.store.list(client, "alarm");
  if (!all.ok) return 0;
  const now = await d.now();
  let n = 0;
  for (const a of marketingAlarmsToEscalate(
    all.records.map((r) => r.record), now)) {
    const r = await upsert(d.store, client, "alarm",
      marketingAlarmKey(a), { ...a, escalatedAt: now,
        escalatedTo: "operations-manager" });
    if (r.ok) n += 1;
  }
  return n;
}
