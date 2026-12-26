// The moves of a meeting's talks after a ruling against them: the chair
// is asked once, the old talks are set aside when the decisions are put
// again, and an action done again goes to the chair to read.
import {
  MARKETING_TALK_ROUNDS, type MarketingMeeting,
} from "@payroll/contract";
import {
  marketingSaid, marketingTalkActed, marketingTalkDue, marketingTalkFile,
  type MarketingTalk,
} from "@payroll/engine/marketing";
import {
  marketingOk, marketingRefuse, type MarketingStoreOps,
} from "../ports";
import { marketingKeyedId } from "./common";
import { marketingActHeld, marketingActRead } from "./talks-acted";
import {
  marketingDecisionTalks, marketingMeetingOf, marketingMeetingRedo,
} from "./talks-meeting-redo";

/** The chair's one task for every decision talk ruled against; after as
 * many tries as there are rounds, the account manager is told. */
export async function marketingMeetingAskAgain(tx: MarketingStoreOps,
  talks: readonly { record: MarketingTalk; version: number }[],
  at: string) {
  const due = talks.filter((r) => marketingTalkDue(r.record));
  const first = due[0]!.record;
  // one talk for each attendee at each time the decisions were put
  const tries = talks.length / new Set(talks.map((r) => r.record.asker))
    .size;
  const id = marketingKeyedId("task-redo", first.client,
    marketingMeetingOf(first), String(talks.length));
  for (const { record, version } of due) {
    const t = { ...record };
    const ok = tries > MARKETING_TALK_ROUNDS
      ? await marketingActHeld(tx, t, at)
      : await marketingMeetingRedo(tx, t, at, id);
    const w = ok && await tx.replace(t.client, "consult", t, version);
    if (!w || !w.ok) return marketingRefuse("store-failed", "no task");
  }
  return null;
}

/** Marks what was ruled against as acted on by the chair's new close;
 * answers how many times the decisions will then have been put. */
export async function marketingMeetingSetAside(tx: MarketingStoreOps,
  m: MarketingMeeting, at: string) {
  const l = await marketingDecisionTalks(tx, m.client, m.id);
  if (!l.ok) return marketingRefuse("store-failed", l.message);
  for (const { record, version } of l.records) {
    const done = marketingTalkActed(record,
      { event: "The chair put the decisions to the meeting again." }, at);
    if (!done.ok) continue;
    const w = await tx.replace(m.client, "consult", done.talk, version);
    if (!w.ok) return marketingRefuse("store-failed", w.message);
  }
  return l.records.length / m.attendees.length + 1;
}

/** The owner's report of an action done again, put to the chair. */
export async function marketingMeetingRefiled(tx: MarketingStoreOps,
  run: { client: string; period: string }, id: string, words: string,
  now: string) {
  const c = await tx.get(run.client, "consult", id);
  if (!c.ok) return marketingRefuse("no-such-document", "no such talk");
  const m = marketingTalkFile(c.record, marketingSaid(words), now);
  if (!m.ok) return marketingRefuse("already-decided", m.why);
  const next = { ...m.talk };
  if (!await marketingActRead(tx, next, { now, period: run.period })) {
    return marketingRefuse("store-failed", "nobody was asked to read it");
  }
  const w = await tx.replace(run.client, "consult", next, c.version);
  return w.ok ? marketingOk({ talk: next.id, state: next.state,
    asker: next.asker }) : marketingRefuse("store-failed", w.message);
}
