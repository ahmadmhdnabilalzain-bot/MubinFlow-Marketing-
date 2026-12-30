// One matter is one open row, and a talk that ends well leaves none. A
// later hold of a talk has a name of its own (`talk x #2`): the answered
// rows of its earlier holds close as it is raised, and it says their words.
import type { MarketingAlarm } from "@payroll/contract";
import type { MarketingTalk } from "@payroll/engine/marketing";
import type { MarketingStore, MarketingStoreOps } from "../ports/store";

/** Why the rows of a talk that ended well are closed. */
export const MARKETING_TALK_DONE = "done: the new version was accepted";

const rowsOf = async (store: MarketingStore, client: string,
  talk: string) => {
  const l = await store.list(client, "alarm", (a) => a.kind === "talk-held"
    && a.ofTalk === talk);
  if (!l.ok) throw new Error(l.message);
  return l.records.map((x) => x.record);
};

const openRows = async (store: MarketingStore, client: string,
  talk: string) => (await rowsOf(store, client, talk))
  .filter((a) => a.closedAt === undefined);

async function close(store: MarketingStoreOps, client: string,
  subject: string, why: string, at: string) {
  const got = await store.get(client, "alarm", `talk-held/${subject}`);
  if (!got.ok || got.record.closedAt !== undefined) return;
  const w = await store.replace(client, "alarm",
    { ...got.record, closedAt: at, closedWhy: why }, got.version);
  if (!w.ok) throw new Error(`talk-held/${subject} could not be closed`);
}

/** `alarm`, the row of a later hold of its talk, as it is to be filed:
 * each answered row of an earlier hold closes, and its words are said on
 * this one. */
export async function marketingLaterHold(store: MarketingStore,
  client: string, alarm: MarketingAlarm): Promise<MarketingAlarm> {
  if (alarm.ofTalk === undefined || !/ #\d+$/.test(alarm.subject)) {
    return alarm;
  }
  const earlier = (await rowsOf(store, client, alarm.ofTalk)).filter((x) =>
    x.answer !== undefined && x.subject !== alarm.subject)
    .sort((x, y) => x.answer!.at.localeCompare(y.answer!.at));
  for (const a of earlier.filter((x) => x.closedAt === undefined)) {
    await close(store, client, a.subject, "held again on a new row",
      alarm.raisedAt);
  }
  const words = earlier.at(-1)?.answer?.words;
  if (words === undefined) return alarm;
  // nothing is cut: where the row has no room for the words, it says
  // where they are, or nothing: they stay whole on the closed row
  const add = [` Answered before: "${words}".`,
    " Answered before: see the closed row."]
    .find((x) => alarm.figures.length + x.length <= 400);
  return add === undefined ? alarm
    : { ...alarm, figures: alarm.figures + add };
}

/** Confirmed, with nothing ruled against it left to do or left refused. */
const endedWell = (t: MarketingTalk) => t.state === "confirmed"
  && !(t.stands === false && !t.acted) && t.lifted !== false;

/** Closes every open row of each talk of `talks` that ended well. */
export async function marketingTalkRowsDone(store: MarketingStore,
  client: string, talks: readonly MarketingTalk[], at: string):
Promise<void> {
  for (const t of talks.filter(endedWell)) {
    for (const a of await openRows(store, client, t.id)) {
      await close(store, client, a.subject, MARKETING_TALK_DONE, at);
    }
  }
}
