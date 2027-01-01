// A talk whose seat has nothing to say holds its order, and the account
// manager is told: one alarm each time it is held. Answering that alarm
// in words is the way out; no time and no silent closing releases it.
import { marketingGoneTalks } from "./slot-live";
import { HELD_TO } from "../../../../../tools/lib/held-to.mjs";

import { MarketingAlarm, rowSeat,
} from "@payroll/contract";
import {
  marketingAlarmWords, marketingAnswerBy, marketingTalkAfterWord,
  marketingTalkNeedsPerson, marketingTalkPaced, marketingTalkRefusalHolds,
  marketingTalkDropped, marketingTalkDue, marketingTalkFiled,
  marketingTalkRetries,
  marketingTalkRetry, marketingTalkWaits,
  type MarketingTalk,
} from "@payroll/engine/marketing";
import type {
  MarketingStore, MarketingStoreOps,
} from "../ports/store";
import { marketingLaterHold } from "./talk-rows";

/** An alarm on a read that kept failing has a subject starting so. */
export const MARKETING_UNREAD = "unread ";

/** A talk's own row: the talk takes the answer, no shelf is named. */
export type MarketingTalkRow = { talk: MarketingTalk; subject: string };

/** The alarm of this hold of `t`: a later hold has its own. */
export function marketingTalkHeldSubject(t: MarketingTalk):
string {
  const n = marketingTalkRetries(t);
  const again = n ? ` #${n + 1}` : "";
  return `talk ${t.id}${again}`;
}

/** The alarm of a ruling its maker has not acted on: one a task placed. */
export const marketingTalkActSubject = (t: MarketingTalk) =>
  // cancelled work waits on no task: one name for its one row. Else the
  // task it waits on: the asker's read once a version is filed
  marketingTalkDropped(t) ? `cancelled ${t.id}`
    : `act ${marketingTalkFiled(t) ? t.askerTask : t.consultTask}`;

type Shelf = MarketingAlarm["shelf"];
type WaitsOn = MarketingAlarm["waitsOn"];

const talkOver = (t: MarketingTalk) =>
  t.state === "confirmed" && !marketingTalkDue(t);

/** A reason with no line in ENDS (a thing not sent, not there, not begun,
 * or told once) is closed only by the code that sees it done. */
const DAY_MS = 86_400_000;
/** `over`: the talk's state in which the sweep closes the row; without
 * it only the raiser does. `repeats`: answered and still so, it is asked
 * again a day later, for money waits on it. */
type Rule = { over?: (t: MarketingTalk) => boolean; repeats: boolean };
const ENDS: Record<NonNullable<WaitsOn>, Rule> = {
  "talk-open": { over: talkOver, repeats: false },
  "act-owed": { over: talkOver, repeats: true },
  // a lowered budget the campaign does not yet keep to
  "ads-over-budget": { repeats: true },
  // an order standing on our side: its closer is the order loop
  "step-stuck": { repeats: true },
};

/** Whether a row a person answered opens again: it now says another
 * thing, or its kind repeats and a day has passed. A talk's hold does
 * not: the answer releases it, and a shelf may tell of it before reading
 * that answer. */
function opensAgain(was: MarketingAlarm, now: MarketingAlarm) {
  if (now.subject.startsWith("talk ")) return false;
  if (was.figures !== now.figures || was.clientWords !== now.clientWords) {
    return true;
  }
  return now.waitsOn !== undefined && ENDS[now.waitsOn].repeats
    && Date.parse(now.raisedAt) - Date.parse(was.answer!.at) >= DAY_MS;
}

/** `was` brought up to what `now` says. The same matter keeps its first
 * day and its deadline, or it would never fall overdue. */
function broughtUp(was: MarketingAlarm, now: MarketingAlarm) {
  const open = was.closedAt === undefined && was.answer === undefined;
  const old = was.history ?? [];
  // two reasons taking turns add each once, not a line a pass
  const known = open && (was.figures === now.figures || old.some((h) =>
    h.figures === was.figures && !h.closedAt && !h.answer));
  const history = known ? old : [...old, { figures: was.figures,
    raisedAt: was.raisedAt, ...was.closedAt ? { closedAt: was.closedAt }
      : {}, ...was.answer ? { answer: was.answer } : {} }];
  const { answer: _a, closedAt: _c, closedWhy: _w, waitsOn: _o,
    ...kept } = was;
  // a go on that was used buys nothing again
  if (was.closedWhy === "made again") delete kept.goOns;
  // reopened, it has not been sent up: the sweep sends it up again
  if (!open) {
    delete kept.escalatedAt;
    delete kept.escalatedTo;
  }
  // asked again after an answer: a deadline from now, not one long past
  if (was.answer && now.waitsOn && ENDS[now.waitsOn].repeats) {
    kept.answerBy = now.answerBy;
  }
  return { ...kept, figures: now.figures, clientWords: now.clientWords,
    ...history.length ? { history } : {},
    ...now.waitsOn ? { waitsOn: now.waitsOn } : {},
    ...now.cause ? { cause: now.cause } : {},
    ...now.asked ? { asked: now.asked } : {},
    ...now.order ? { order: now.order } : {},
    ...now.matter ? { matter: now.matter } : {} };
}

/** The row of a talk's first hold, where `subject` names a later one: the
 * same matter, whose first day and deadline the later row keeps. */
async function firstHold(store: MarketingStore, client: string,
  subject: string): Promise<MarketingAlarm | undefined> {
  const name = subject.replace(/ #\d+$/, "");
  if (name === subject) return undefined;
  const got = await store.get(client, "alarm", `talk-held/${name}`);
  return got.ok ? got.record : undefined;
}

type Held = [what: string, figures: string, at: string];
type Rest = [owner: MarketingAlarm["owner"],
  waitsOn?: WaitsOn | undefined, cause?: string | undefined,
  asked?: MarketingAlarm["asked"], order?: string | undefined,
  matter?: string | undefined];

/** Who takes the answer is part of the call: a shelf, or the talk whose
 * own row it is. A call with neither does not typecheck. */
export async function marketingHeldAlarm(store: MarketingStore,
  client: string, ...row:
  | [own: MarketingTalkRow, ...held: Held, shelf: Shelf | undefined,
    ...rest: Rest]
  | [subject: string, ...held: Held, shelf: Shelf, ...rest: Rest]):
Promise<boolean> {
  const [named, what, figures, at, shelf,
    owner, waitsOn, cause, asked, order, matter] = row;
  const subject = typeof named === "string" ? named : named.subject;
  const ofTalk = typeof named === "string" ? undefined : named.talk.id;
  const first = await firstHold(store, client, subject);
  const built = MarketingAlarm.parse({ client, kind: "talk-held", subject,
    raisedAt: first?.raisedAt ?? at,
    answerBy: first?.answerBy ?? marketingAnswerBy(at),
    figures,
    clientWords: marketingAlarmWords("talk-held", what),
    owner: rowSeat(owner, `the alarm on ${subject}`),
    ...shelf ? { shelf } : {}, ...ofTalk ? { ofTalk } : {},
    ...waitsOn ? { waitsOn } : {}, ...cause ? { cause } : {},
    ...asked ? { asked } : {}, ...order ? { order } : {},
    ...matter ? { matter } : {} });
  const alarm = await marketingLaterHold(store, client, built);
  const w = await store.create(client, "alarm", alarm);
  if (w.ok) return true;
  if (w.code !== "exists") return false;
  // a row that moved under us is read again: two at once give one
  for (let go = 0; go < 3; go += 1) {
    const got = await store.get(client, "alarm", `talk-held/${subject}`);
    if (!got.ok) return false;
    const was = got.record;
    const open = was.closedAt === undefined && was.answer === undefined;
    // closed by the code, the matter was over: its return is a new
    // opening. One a person settled stays so until something new comes
    if (was.closedWhy === undefined && was.answer !== undefined
      && !opensAgain(was, alarm)) return true;
    // a talk's row may have two tellers: a reason it has carried while
    // open is no change, or they would write it in turn at every pass
    const carried = was.figures === alarm.figures || (ofTalk !== undefined
      && (was.history ?? []).some((h) => h.figures === alarm.figures
        && !h.closedAt && !h.answer));
    if (open && carried && was.waitsOn === waitsOn
      && was.cause === alarm.cause) {
      return true;
    }
    if ((await store.replace(client, "alarm", broughtUp(was, alarm),
      got.version)).ok) {
      return true;
    }
  }
  return false;
}

/** The matter is over: its row closes by itself, answered or not. True
 * where no open row is left. */
export async function marketingHeldOver(store: MarketingStoreOps,
  client: string, subject: string, why: string, at: string):
  Promise<boolean> {
  const got = await store.get(client, "alarm", `talk-held/${subject}`);
  if (!got.ok) return got.code === "not-found";
  if (got.record.closedAt !== undefined) return true;
  return (await store.replace(client, "alarm",
    { ...got.record, closedAt: at, closedWhy: why }, got.version)).ok;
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

/** Writes on a row the order step that holds it now. */
export async function marketingRowStep(store: MarketingStoreOps,
  client: string, subject: string, step: string): Promise<void> {
  const got = await store.get(client, "alarm", `talk-held/${subject}`);
  if (!got.ok || got.record.step === step) return;
  await store.replace(client, "alarm",
    { ...got.record, step }, got.version);
}

/** `figures` states what happened to `t`. */
export async function marketingTalkHeldAlarm(store: MarketingStore,
  client: string, t: MarketingTalk, figures: string, at: string,
  shelf?: Shelf, waitsOn?: WaitsOn, order?: string): Promise<boolean> {
  // a gone slot's talk waits in silence
  if ((await marketingGoneTalks(store, client, [t])).size) return true;
  const name = marketingTalkHeldSubject(t);
  return marketingHeldAlarm(store, client, { talk: t, subject: name }, name,
    figures, at, shelf,
    "account-manager", waitsOn, undefined, undefined, order);
}

/** Every talk of `talks` that waits for a person, or whose question on a
 * ruling waits for the talk to come back (the team's alarm from the third
 * ruling, LEDGER 5dg), told once each. A row names the `order` it holds, so
 * that its answer wakes that order. */
export async function marketingTalksHeldTold(store: MarketingStore,
  client: string, talks: readonly MarketingTalk[], what: string,
  at: string, shelf?: Shelf, order?: string): Promise<void> {
  for (const t of talks.filter((t) => marketingTalkNeedsPerson(t)
    || marketingTalkPaced(t) || marketingTalkRefusalHolds(t))) {
    // a seat that never gave every point: the row says who left out what
    const left = marketingTalkAfterWord(t).find((x) => x.kind === "event"
      && x.text.includes(" left out: "));
    const why = `${what}: ${t.asker} with ${t.to} is held`
      + (left ? `. ${left.text}` : "");
    if (!await marketingTalkHeldAlarm(store, client, t, why, at, shelf,
      "talk-open", order)) {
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

/** A task blocked for leaving the talk owed, or waiting on the talk's
 * clock for it, is placed again. */
async function queuedAgain(store: MarketingStoreOps, client: string,
  t: MarketingTalk): Promise<boolean> {
  for (const id of [t.consultTask, t.askerTask]) {
    const got = await store.get(client, "task", id);
    const why = got.ok ? got.record.blockedReason : undefined;
    if (!got.ok || (why !== "no-progress" && why !== "consult")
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

/** Every open row that waited for a talk now confirmed, nothing owed. */
export async function marketingTalkRowsOver(store: MarketingStoreOps,
  client: string, at: string): Promise<void> {
  const rows = await store.list(client, "alarm", (a) =>
    a.kind === "talk-held" && a.closedAt === undefined);
  const talks = await store.list(client, "consult");
  // a failed read says nothing is over
  if (!rows.ok || !talks.ok) return;
  const gone = await marketingGoneTalks(store, client,
    talks.records.map((x) => x.record));
  for (const { record: row } of rows.records) {
    const t = talks.records.map((x) => x.record).find((c) =>
      row.subject.split(" #")[0] === `talk ${c.id}`
      || row.subject === marketingTalkActSubject(c)
      || row.subject === `act ${c.consultTask}`);
    const why = !t ? undefined : gone.has(t.id)
      ? `talk ${t.id} waits: its slot is no longer in the calendar`
      : row.waitsOn && ENDS[row.waitsOn].over?.(t)
        ? `talk ${t.id} is confirmed` : undefined;
    if (why === undefined) continue;
    if (!await marketingHeldOver(store, client, row.subject, why, at)) {
      throw new Error(`talk-held/${row.subject} could not be closed`);
    }
  }
}

/** Marks a row known to buy nothing (`free`): words alone release it. A
 * row that has since come to buy loses the mark. */
export async function marketingRowByWords(store: MarketingStoreOps,
  client: string, subject: string, free = true): Promise<void> {
  const got = await store.get(client, "alarm", `talk-held/${subject}`);
  if (!got.ok || !!got.record.byWords === free) return;
  const { byWords: _was, ...rest } = got.record;
  const w = await store.replace(client, "alarm",
    { ...rest, ...(free && { byWords: true as const }) }, got.version);
  if (!w.ok) throw new Error(`talk-held/${subject}: ${w.message}`);
}
