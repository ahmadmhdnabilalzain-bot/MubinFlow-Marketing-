// A late or wrong figure sent up to the operations manager as a talk
// (the one rule, engine talks.ts). The account manager opened it, with
// the alarm's own figures; the operations manager answers in its own
// words through `alarm_answer`; only the account manager ends it. It
// holds delivery only where the late thing is a piece being delivered.
import {
  marketingAlarmKey, type MarketingAlarm,
} from "@payroll/contract";
import {
  marketingTalkAnswer, marketingTalkOpen, type MarketingTalk,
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

/** The talk that tells of a talk stuck by damage. */
export const marketingTalkStuckId = (client: string, stuck: string) =>
  marketingKeyedId("talk", client, "stuck", stuck);

/** A talk that holds an order by damage goes up to the operations
 * manager on the same road, once, with its task. It holds nothing. Where
 * that manager's word `releases`, it is the one who confirms: the facts
 * are the code's event, and its confirmation is its own. */
export async function marketingTalkStuck(store: MarketingStore,
  client: string, stuck: string, says: string,
  at: { now: string; period: string | undefined },
  releases = false): Promise<boolean> {
  const id = marketingTalkStuckId(client, stuck);
  const period = at.period;
  const r = await store.transaction(client, async (tx) => {
    if ((await tx.get(client, "consult", id)).ok) return marketingOk({});
    // no period, no task: left for the pass that has one
    if (period === undefined) return marketingOk({});
    const t = marketingTalkOpen({ id, client, channel: "escalation",
      ...(releases ? { opener: "operations-manager",
        to: "account-manager", event: "opener" as const }
        : { opener: "account-manager", to: "operations-manager" }),
      question: marketingToldCut(says, 400), noHold: true }, at.now);
    const w = await tx.create(client, "consult", t);
    const got = await tx.get(client, "consult", id);
    if (!w.ok || !got.ok) {
      return marketingRefuse("store-failed", "not told");
    }
    return await marketingTalkFollow(tx as Tx, got.record, got.version,
      { now: at.now, period }) ?? marketingOk({});
  });
  return r.ok;
}

/** Marks an old talk settled, once the operations manager has confirmed
 * the talk that told it. Nothing else settles one. */
export async function marketingTalkSettle(store: MarketingStore,
  old: MarketingTalk): Promise<boolean> {
  const by = marketingTalkStuckId(old.client, old.id);
  const r = await store.transaction(old.client, async (tx) => {
    const told = await tx.get(old.client, "consult", by);
    const said = told.ok && told.record.state === "confirmed"
      && told.record.turns.some((x) =>
        x.kind === "confirm" && x.by === "operations-manager");
    const got = await tx.get(old.client, "consult", old.id);
    if (!said || !got.ok) return marketingRefuse("store-failed", "not yet");
    const w = await tx.replace(old.client, "consult",
      { ...got.record, settledBy: by }, got.version);
    return w.ok ? marketingOk({}) : marketingRefuse("store-failed",
      w.message);
  });
  return r.ok;
}
