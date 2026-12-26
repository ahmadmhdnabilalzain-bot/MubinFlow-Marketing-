// A support talk nobody drafted in: the account manager is told, and the
// answer to that alarm asks the seat once more, on the same road, with
// the words given. The client has its line already and is not written to.
import {
  MarketingAlarm, type MarketingSupportEntry,
} from "@payroll/contract";
import {
  marketingAlarmWords, marketingAnswerBy, marketingTalkAnswer,
  marketingTalkBookkeeping, marketingTalkRetries, marketingTalkUnheard,
  type MarketingTalk,
} from "@payroll/engine/marketing";
import { marketingOk, type MarketingStore } from "../ports";
import { marketingKeyedId } from "./common";
import type { MarketingSupportDrafter } from "./support-answer";
import {
  marketingSupportAsked, marketingSupportSaid,
} from "./support-asked";
import {
  marketingSupportHash, marketingSupportRead, marketingSupportSay,
} from "./support-words";
import { marketingTalkFollow } from "./talks";
import { marketingTalkHeldSubject } from "./talks-held";
import { marketingTalkPeriod } from "./talks-s";

const talkOf = (store: MarketingStore, e: MarketingSupportEntry) =>
  store.get(e.client, "consult",
    marketingKeyedId("talk-support", e.client, e.id));

const WRITES = "account-manager";

/** The row of a held reply: it shows the draft that waits, whole, and
 * goes to the operations manager where the account manager wrote it. */
function row(t: MarketingTalk, e: MarketingSupportEntry, why: string,
  at: string, waits: boolean, alone: boolean): MarketingAlarm {
  const subject = marketingTalkHeldSubject(t);
  const said = t.turns.filter((x) => x.kind === "answer" && x.by === t.to);
  // only where a declared answer is the pass: a talk with no task
  const w = alone
    ? marketingSupportRead(said.at(-1)?.text ?? "") : null;
  const up = alone && t.to === WRITES;
  return MarketingAlarm.parse({ client: e.client, kind: "talk-held",
    subject, raisedAt: at, answerBy: marketingAnswerBy(at),
    figures: `support entry ${e.id}: ${why}`,
    clientWords: marketingAlarmWords("talk-held", subject),
    owner: WRITES, held: "support",
    ...(waits ? { waits: true } : w
      ? { draft: { ...w, print: marketingSupportHash(w) } } : {}),
    ...(up ? { escalatedAt: at, escalatedTo: "operations-manager" }
      : {}) });
}

/** Tells the account manager of the talk as it stands. */
export async function marketingSupportHeld(store: MarketingStore,
  e: MarketingSupportEntry, seat: string, at: string,
  why = `${seat} drafted nothing`, waits = false): Promise<boolean> {
  const t = await talkOf(store, e);
  if (!t.ok) return false;
  const task = await store.get(e.client, "task", t.record.askerTask);
  const alone = !task.ok && task.code === "not-found";
  const w = await store.create(e.client, "alarm",
    row(t.record, e, why, at, waits, alone));
  return w.ok || w.code === "exists";
}

/** The words that released the talk and are not yet put to the seat. */
function waiting(t: MarketingTalk): string | undefined {
  const [before, last] = [t.turns.at(-2), t.turns.at(-1)];
  return t.state === "open" && marketingTalkRetries(t) > 0 && before
    && marketingTalkBookkeeping(before) && last?.kind === "ask"
    ? last.text : undefined;
}

export async function marketingSupportReask(env: { store: MarketingStore;
  now: () => string }, draft: MarketingSupportDrafter,
  e: MarketingSupportEntry): Promise<void> {
  const got = await talkOf(env.store, e);
  const note = got.ok ? waiting(got.record) : undefined;
  if (!got.ok || note === undefined) return;
  const t = got.record, now = env.now();
  const d = await marketingSupportAsked(draft, { seat: t.to, round: 2,
    matter: e.matter, topic: e.topic, lang: e.lang, email: e.email,
    order: e.order, message: e.message, from: t.asker, final: true, note });
  // refused before it was asked: the next pass asks
  if (!d.ok) return;
  if (!marketingSupportSaid(d)) {
    const next = marketingTalkUnheard(t, t.to, now);
    const w = await env.store.replace(e.client, "consult", next, got.version);
    if (w.ok && !await marketingSupportHeld(env.store, e, t.to, now)) {
      throw new Error(`no alarm could be raised on support entry ${e.id}`);
    }
    return;
  }
  const m = marketingTalkAnswer(t, t.to, marketingSupportSay(d), now);
  if (!m.ok) throw new Error(`support talk ${t.id}: ${m.why}`);
  const period = await marketingTalkPeriod(env.store, e.client, now);
  const r = await env.store.transaction(e.client, async (tx) => {
    const bad = await marketingTalkFollow(tx, m.talk, got.version,
      { now, period });
    return bad ?? marketingOk({});
  });
  if (r.ok) return;
  // no job, so no task can be filed: the answer stays on the record
  if (t.jobNumber === undefined) {
    const w = await env.store.replace(e.client, "consult", m.talk,
      got.version);
    if (w.ok) return;
  }
  throw new Error(`support talk ${t.id}: ${r.message}`);
}
