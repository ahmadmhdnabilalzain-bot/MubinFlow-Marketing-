// A talk whose seat has nothing to say holds its order, and the account
// manager is told: one alarm each time it is held. Answering that alarm
// in words is the way out; no time and no silent closing releases it.
import { MarketingAlarm } from "@payroll/contract";
import {
  marketingAlarmWords, marketingAnswerBy, marketingTalkNeedsPerson,
  marketingTalkRetries, marketingTalkDue, marketingTalkFiled,
  marketingTalkRetry, marketingTalkWaits,
  type MarketingTalk,
} from "@payroll/engine/marketing";
import type {
  MarketingStore, MarketingStoreOps,
} from "../ports/store";

/** The alarm of this hold of `t`: a later hold has its own. */
export function marketingTalkHeldSubject(t: MarketingTalk): string {
  const n = marketingTalkRetries(t);
  const again = n ? ` #${n + 1}` : "";
  return `talk ${t.id}` + again;
}

/** The alarm of a ruling its maker has not acted on: one a task placed. */
export const marketingTalkActSubject = (t: MarketingTalk) =>
  // the task it waits on: the asker's read once a version is filed
  `act ${marketingTalkFiled(t) ? t.askerTask : t.consultTask}`;

type Shelf = MarketingAlarm["shelf"];

/** A held matter's alarm. True when it stands. */
export async function marketingHeldAlarm(store: MarketingStore,
  client: string, subject: string, what: string, figures: string,
  at: string, shelf?: Shelf,
  owner: MarketingAlarm["owner"] = "account-manager"): Promise<boolean> {
  const alarm = MarketingAlarm.parse({ client, kind: "talk-held", subject,
    raisedAt: at, answerBy: marketingAnswerBy(at),
    figures,
    clientWords: marketingAlarmWords("talk-held", what),
    owner, ...shelf ? { shelf } : {} });
  const w = await store.create(client, "alarm", alarm);
  return w.ok || w.code === "exists";
}

/** `figures` states what happened to `t`. */
export async function marketingTalkHeldAlarm(store: MarketingStore,
  client: string, t: MarketingTalk, figures: string, at: string,
  shelf?: Shelf): Promise<boolean> {
  const name = marketingTalkHeldSubject(t);
  return marketingHeldAlarm(store, client, name, name, figures, at, shelf);
}

/** Every talk of `talks` that waits for a person, told once each. */
export async function marketingTalksHeldTold(store: MarketingStore,
  client: string, talks: readonly MarketingTalk[], what: string,
  at: string, shelf?: Shelf): Promise<void> {
  for (const t of talks.filter(marketingTalkNeedsPerson)) {
    const why = `${what}: ${t.asker} with ${t.to} is held`;
    if (!await marketingTalkHeldAlarm(store, client, t, why, at, shelf)) {
      throw new Error(`no alarm could be raised on talk ${t.id}`);
    }
  }
}

/** A talk kept outside the talk records, taken up by its own shelf: the
 * answer to the alarm of this hold releases it. */
export async function marketingTalkReleased(store: MarketingStore,
  client: string, t: MarketingTalk): Promise<MarketingTalk> {
  const got = await store.get(client, "alarm",
    `talk-held/${marketingTalkHeldSubject(t)}`);
  const a = got.ok ? got.record.answer : undefined;
  return a ? marketingTalkRetry(t, a.at, { by: a.by, words: a.words }) : t;
}

/** A task blocked for leaving the talk owed is placed again. */
async function queuedAgain(store: MarketingStoreOps, client: string,
  t: MarketingTalk): Promise<boolean> {
  for (const id of [t.consultTask, t.askerTask]) {
    const got = await store.get(client, "task", id);
    if (!got.ok || got.record.blockedReason !== "no-progress"
      || !marketingTalkWaits(t).includes(got.record.agent)) continue;
    const { blockedReason: _r, blockedAt: _a, blockedNote: _n, ...rest }
      = got.record;
    const w = await store.replace(client, "task",
      { ...rest, state: "queued" }, got.version);
    if (!w.ok) return false;
  }
  return true;
}

/** The answer to a talk-held alarm releases its talk, once, the words
 * filed as the speaker's own turn. False where no shelf knows it. */
export async function marketingTalkHeldRelease(store: MarketingStoreOps,
  client: string, alarm: MarketingAlarm, by: string, words: string,
  at: string): Promise<boolean> {
  const l = await store.list(client, "consult",
    (t) => marketingTalkHeldSubject(t) === alarm.subject);
  if (!l.ok) return false;
  // the answer door places that task again: nothing to release here
  const owed = await store.list(client, "consult", (t) =>
    marketingTalkDue(t) && marketingTalkActSubject(t) === alarm.subject);
  if (!owed.ok) return false;
  for (const { record, version } of l.records) {
    const next = marketingTalkRetry(record, at, { by, words });
    const w = await store.replace(client, "consult", next, version);
    if (!w.ok || !await queuedAgain(store, client, next)) return false;
  }
  return l.records.length + owed.records.length > 0
    || alarm.shelf !== undefined;
}
