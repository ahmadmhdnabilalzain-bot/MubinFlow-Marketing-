// A late or wrong figure sent up to the operations manager as a talk
// (the one rule, engine talks.ts). The account manager opened it, with
// the alarm's own figures; the operations manager answers in its own
// words through `alarm_answer`; only the account manager ends it. It
// holds delivery only where the late thing is a piece being delivered.
import {
  marketingAlarmKey, type MarketingAlarm,
} from "@payroll/contract";
import {
  marketingTalkAnswer, marketingTalkOpen,
} from "@payroll/engine/marketing";
import {
  marketingOk, marketingRefuse, type MarketingStore,
} from "../ports";
import { marketingKeyedId } from "./common";
import { marketingTalkFollow } from "./talks";
import { marketingToldCut } from "./told-cut";

type Tx = Parameters<typeof marketingTalkFollow>[0];

/** The alarms about pieces the client is to be delivered. */
const DELIVERED: readonly string[] = ["rounds-near", "rounds-limit"];

export const marketingAlarmTalkId = (client: string,
  a: Pick<MarketingAlarm, "kind" | "subject">) =>
  marketingKeyedId("talk", client, "alarm", a.kind, a.subject);

async function open(tx: Tx, a: MarketingAlarm, at: string) {
  const id = marketingAlarmTalkId(a.client, a);
  const had = await tx.get(a.client, "consult", id);
  if (had.ok) return null;
  const t = marketingTalkOpen({ id, client: a.client,
    channel: "escalation", opener: "account-manager",
    to: "operations-manager",
    question: marketingToldCut(
      `${marketingAlarmKey(a)}: ${a.figures}`, 400),
    ...(DELIVERED.includes(a.kind) ? {} : { noHold: true }) }, at);
  const w = await tx.create(a.client, "consult", t);
  return w.ok ? null : marketingRefuse("store-failed", w.message);
}

/** The talk of an alarm sent up, made once: a later pass makes the one
 * a crash lost. Says whether it stands. */
export async function marketingAlarmUp(store: MarketingStore,
  a: MarketingAlarm, at: string): Promise<boolean> {
  const r = await store.transaction(a.client, async (tx) =>
    await open(tx, a, at) ?? marketingOk({}));
  return r.ok;
}

/** The operations manager's words answer the talk, and the account
 * manager gets the task where it confirms or asks again. */
export async function marketingAlarmAnswered(tx: Tx, a: MarketingAlarm,
  words: string, at: { now: string; period: string }) {
  const lost = await open(tx, a, at.now);
  if (lost !== null) return lost;
  const got = await tx.get(a.client, "consult",
    marketingAlarmTalkId(a.client, a));
  if (!got.ok) return marketingRefuse("store-failed", got.message);
  const m = marketingTalkAnswer(got.record, "operations-manager", words,
    at.now);
  return m.ok ? marketingTalkFollow(tx, m.talk, got.version, at) : null;
}
