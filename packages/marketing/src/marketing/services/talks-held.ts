// A talk whose seat has nothing to say holds its order, and the account
// manager is told: one alarm each time it is held. Answering that alarm
// in words is the way out; no time and no silent closing releases it.
import { MarketingAlarm } from "@payroll/contract";
import {
  marketingAlarmWords, marketingAnswerBy, marketingMarkOf,
  marketingTalkNeedsPerson,
  marketingTalkRetries, marketingTalkDue, marketingTalkRetry,
  type MarketingTalk,
} from "@payroll/engine/marketing";
import type {
  MarketingStore, MarketingStoreOps,
} from "../ports/store";
import { marketingToldCut } from "./told-cut";

/** The alarm of this hold of `t`: a later hold has its own. */
export function marketingTalkHeldSubject(t: MarketingTalk): string {
  const n = marketingTalkRetries(t);
  const again = n ? ` #${n + 1}` : "";
  const name = `talk ${t.id}`, room = 80 - again.length;
  if (name.length <= room) return name + again;
  // cut names keep the whole id's mark, so no two talks share a row
  const mark = ` ${marketingMarkOf(t.id)}`;
  return marketingToldCut(name, room - mark.length) + mark + again;
}

/** The alarm of a ruling its maker has not acted on: one a task placed. */
export const marketingTalkActSubject = (t: MarketingTalk) =>
  marketingToldCut(`act ${t.consultTask}`, 80);

type Shelf = MarketingAlarm["shelf"];

/** A held matter's alarm. True when it stands. */
export async function marketingHeldAlarm(store: MarketingStore,
  client: string, subject: string, what: string, figures: string,
  at: string, shelf?: Shelf,
  owner: MarketingAlarm["owner"] = "account-manager"): Promise<boolean> {
  const alarm = MarketingAlarm.parse({ client, kind: "talk-held", subject,
    raisedAt: at, answerBy: marketingAnswerBy(at),
    figures: marketingToldCut(figures, 400),
    clientWords: marketingAlarmWords("talk-held", what),
    owner, ...shelf ? { shelf } : {} });
  const w = await store.create(client, "alarm", alarm);
  return w.ok || w.code === "exists";
}

/** The operations manager is told of a held matter's hand-up `handUp`,
 * noted on the matter's own row, each hand-up once. */
export async function marketingHeldToldUp(store: MarketingStore,
  client: string, subject: string, handUp: number, at: string) {
  const got = await store.get(client, "alarm", `talk-held/${subject}`);
  if (!got.ok) throw new Error(got.message);
  const told = got.record.toldUp ?? [];
  const last = Math.max(0, ...told.map((x) => x.handUp));
  if (handUp <= last) return;
  const more = Array.from({ length: handUp - last }, (_, i) =>
    ({ to: "operations-manager" as const, handUp: last + i + 1, at }));
  const w = await store.replace(client, "alarm",
    { ...got.record, toldUp: [...told, ...more] }, got.version);
  if (!w.ok) throw new Error(`talk-held/${subject}: ${w.message}`);
}

/** A talk about a held row files none of its own, or each row would beget
 * the next: the alarm sent up, and whatever is asked while answering it. */
export async function marketingAboutHeld(ops: MarketingStoreOps,
  t: MarketingTalk): Promise<boolean> {
  if (t.question.startsWith("talk-held/talk ")) return true;
  const got = await ops.get(t.client, "task", t.askerTask);
  return got.ok && got.record.artifact === "escalation"
    && (got.record.key ?? "").startsWith("alarm-talk-held-talk-");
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
    const w = await store.replace(client, "consult",
      marketingTalkRetry(record, at, { by, words }), version);
    if (!w.ok) return false;
  }
  return l.records.length + owed.records.length > 0
    || alarm.shelf !== undefined;
}
