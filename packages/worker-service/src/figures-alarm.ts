// Raising an alarm once, and sending an unanswered one up.
import {
  marketingAlarmKey, type MarketingAlarmKind, type MarketingAlarmReply,
} from "@payroll/contract";
import {
  marketingAlarmsToEscalate, marketingAlarmWords, marketingAnswerBy,
  marketingRowWaits,
} from "@payroll/engine/marketing";
import {
  marketingAlarmUp, marketingAnswerAlarm, marketingDeclaredRow,
  marketingOk, marketingRefuse,
} from "@payroll/marketing/marketing";
import type { FigureDeps } from "./figures-deps";
import { createOnce, upsert } from "./figures-store";

/** Raises the alarm for a kind and subject; a second call for the same
 * pair does nothing. Says whether it was raised now. */
export async function raiseAlarm(d: FigureDeps, client: string,
  kind: MarketingAlarmKind, subject: string, figures: string,
  what: string, jobNumber?: string, piece?: string): Promise<boolean> {
  const at = await d.now();
  return createOnce(d.store, client, "alarm", { client, kind, subject,
    ...(jobNumber === undefined ? {} : { jobNumber }),
    ...(piece === undefined ? {} : { piece }),
    raisedAt: at, answerBy: marketingAnswerBy(at),
    figures: figures,
    clientWords: marketingAlarmWords(kind, what),
    owner: "account-manager" });
}

/** The answer of the seat that gives it: an action or a reason. */
export async function answerAlarm(d: FigureDeps, client: string,
  kind: MarketingAlarmKind, subject: string,
  a: { kind: "action" | "reason"; words: string;
    reply?: MarketingAlarmReply; goOn?: true; round?: number;
    /** A "new date" row: when the post goes out. */
    date?: string },
  by: "account-manager" | "operations-manager" = "account-manager"):
  Promise<boolean> {
  // a held piece's declared reply counts with or without words; free
  // words on its row are filed at any length
  const declared = ["stop", "go-on", "remake"].includes(a.reply?.do ?? "");
  if (a.words.trim().length < 10 && !declared
    && !marketingDeclaredRow(subject)) return false;
  const at = await d.now();
  // the answer and the release of a held talk are stored together
  const r = await d.store.transaction(client, async (tx) => {
    const w = await marketingAnswerAlarm(tx, client, kind, subject, at,
      by, { ...a,
        words: a.words.trim() || a.reply?.do || "-" });
    // words noted on the open row are committed, not rolled back
    return w.ok || w.noted ? marketingOk({ refused: !w.ok })
      : marketingRefuse("already-decided", w.why);
  });
  if (!r.ok || r.refused) return false;
  // words a row only noted are no yes: the row is still open
  const got = await d.store.get(client, "alarm",
    marketingAlarmKey({ kind, subject }));
  return got.ok && got.record.answer !== undefined;
}

/** Sends each unanswered alarm past its time to the operations manager,
 * once, as a talk; a talk a crash lost is made here too. Returns how
 * many it sent up. */
export async function escalateAlarms(d: FigureDeps, client: string):
  Promise<number> {
  const all = await d.store.list(client, "alarm");
  if (!all.ok) throw new Error(`the alarms cannot be read: ${all.code}`);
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
    if (a.escalatedAt !== undefined
      && (a.answer === undefined || marketingRowWaits(a))
      && a.draft === undefined && a.waits === undefined) {
      await marketingAlarmUp(d.store, a, now);
    }
  }
  return n;
}
