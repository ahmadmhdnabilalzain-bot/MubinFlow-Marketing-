// The one reader of due talks (LEDGER 5dp): the host timer calls it. A
// talk held by silence is due at its own time; then each seat due is
// asked once. It makes nothing and pays for nothing, and no count ends a talk.
import {
  marketingTalkCallEnded, marketingTalkCalled, marketingTalkCalls,
  marketingTalkNoes, marketingTalkStillAsks,
  marketingTalkWake,
  marketingTalkWakeAt,
  type MarketingTalk,
} from "@payroll/engine/marketing";
import type { MarketingStore } from "../ports/store";
import { marketingTellHandUps } from "./talks-told";
import {
  marketingAboutHeld, marketingHeldAlarm, marketingHeldToldUp,
  marketingTalkHeldSubject,
} from "./talks-held";

/** How one channel asks one seat, once. */
export type MarketingTalkAsker =
  (client: string, t: MarketingTalk, who: string) => Promise<void>;

export type MarketingTalkAskers =
  Partial<Record<MarketingTalk["channel"], MarketingTalkAsker>>;

export type MarketingTalkWoken = { id: string; who: string };

/** Due at its slot, or at once where the client has said or done
 * something since the talk's last turn. */
function isDue(t: MarketingTalk, at: string, clientAt?: string) {
  const due = marketingTalkWakeAt(t);
  if (due === undefined) return false;
  const last = t.turns.at(-1)!.at;
  return Date.parse(due) <= Date.parse(at)
    || (clientAt !== undefined
      && Date.parse(clientAt) > Date.parse(last));
}

/** The silent talk's one row, the account manager's, filed under the name
 * its release opens. Where the matter went up past a silent manager the
 * Operations Manager is told too, once a hand-up, in a talk of its own
 * noted on that row. That talk files no row. */
async function alarmed(store: MarketingStore, client: string,
  t: MarketingTalk, who: string, at: string, up: boolean): Promise<void> {
  if (await marketingAboutHeld(store, t)) return;
  const subject = marketingTalkHeldSubject(t);
  const asks = marketingTalkStillAsks(t);
  const owed = asks !== undefined && (who === asks
    || (who === t.ruler && marketingTalkNoes(t).length > 0));
  const why = owed
    ? `${asks} still asks about the ruling, and ${who} is asked again`
    : `${who} said nothing and is asked again`;
  if (!await marketingHeldAlarm(store, client, { talk: t, subject },
    subject, `talk ${t.id} (${t.channel}): ${why}`,
    at, undefined, "account-manager", "talk-open")) {
    throw new Error(`talk ${t.id}: no alarm could be raised`);
  }
  if (up) {
    const got = await store.get(client, "alarm", `talk-held/${subject}`);
    if (!got.ok) throw new Error(got.message);
    const next = (got.record.toldUp?.length ?? 0) + 1;
    await marketingHeldToldUp(store, client, subject, next, at);
  }
  await marketingTellHandUps(store, client, t, subject, at);
}

/** Whether this wake took the matter to a manager higher than before. */
const wentUp = (was: MarketingTalk, now: MarketingTalk) =>
  was.ruler !== undefined && now.ruler !== was.ruler;

/** For a channel whose own step asks its talks: the talk woken where it
 * is due, else as it is. The caller stores it before asking. */
export async function marketingTalkWoken(store: MarketingStore,
  client: string, t: MarketingTalk, at: string): Promise<MarketingTalk> {
  if (!isDue(t, at)) return t;
  const { talk, who } = marketingTalkWake(t, at);
  if (who === undefined) return t;
  await alarmed(store, client, talk, who, at, wentUp(t, talk));
  return talk;
}

/** The record of an asking whose channel filed none of its own: answered
 * where the seat has a turn after its wake, else silent; failed where the
 * asking threw. */
async function filed(store: MarketingStore, client: string, id: string,
  seat: MarketingTalk["asker"], at: string, failed: boolean) {
  const got = await store.get(client, "consult", id);
  if (!got.ok) return;
  const t = got.record as MarketingTalk;
  if (marketingTalkCalls(t).some((c) => c.by === seat && c.at === at
    && c.end !== undefined)) return;
  const woke = t.turns.map((x) => x.reasked === true && x.by === seat
    && x.at === at).lastIndexOf(true);
  const spoke = t.turns.slice(woke + 1)
    .some((x) => x.by === seat && x.kind !== "event");
  const w = await store.replace(client, "consult", marketingTalkCallEnded(
    marketingTalkCalled(t, seat, seat === t.ruler ? "ruling" : "yes", at),
    seat, failed ? "failed" : spoke ? "answered" : "silent"), got.version);
  if (!w.ok) console.error(`talk ${id}: ${w.message}`);
}

/** Asks every due talk of `client` once. The wake is stored before the
 * seat is asked, so a second pass or a stopped run asks nobody twice. A
 * channel with no asker is left untouched and named in `unasked`. */
export async function marketingTalksWake(store: MarketingStore,
  client: string, at: string,
  askers: MarketingTalkAskers, clientAt?: string) {
  const woken: MarketingTalkWoken[] = [], unasked: string[] = [];
  const failed: { id: string; why: string }[] = [];
  const l = await store.list(client, "consult",
    (c) => isDue(c, at, clientAt));
  if (!l.ok) throw new Error(`the talks could not be read: ${l.message}`);
  for (const { record, version } of l.records) {
    const ask = askers[record.channel];
    if (!ask) {
      unasked.push(record.id);
      continue;
    }
    const { talk, who, all } = marketingTalkWake(record, at);
    if (who === undefined) continue;
    const w = await store.replace(client, "consult", talk, version);
    // moved since it was read: the next pass reads it as it now is
    if (!w.ok) continue;
    const fail = (e: unknown) =>
      failed.push({ id: talk.id, why: String(e) });
    try {
      await alarmed(store, client, talk, who, at, wentUp(record, talk));
    } catch (e) {
      fail(e);
    }
    // each asking stands alone: one that throws stops no other
    for (const seat of all) {
      try {
        await ask(client, talk, seat);
        woken.push({ id: talk.id, who: seat });
        await filed(store, client, talk.id, seat, at, false);
      } catch (e) {
        fail(e);
        await filed(store, client, talk.id, seat, at, true);
      }
    }
  }
  return { woken, unasked, failed };
}
