// The release gate's talks that a stopped run or a failed ruling left
// open: after a while with no move, each goes up, is ruled and both
// sides say they have it, so none holds a client's delivery for good.
import { marketingSpoken } from "@payroll/contract";
import {
  marketingTalkAgain, marketingTalkConfirm, marketingTalkDue,
  marketingTalkForced, marketingTalkMended, marketingTalkUnheard,
  marketingTalkUp, marketingTalkWakeAt, type MarketingSeen,
  type MarketingTalk,
  type MarketingTalkSeats,
  marketingTalkPointed, marketingTalkSentBack, marketingTalkSentWhy,
  marketingTalkCalled, marketingTalkCalls,
  marketingTalkCallEnded, marketingTalkNotYet,
  marketingTalkMute, marketingTalkSilenced, type MarketingTalkShelf,
} from "@payroll/engine/marketing";
import { heldForRuler } from "../../../../../tools/lib/ruler-quiet.mjs";
import {
  marketingHolding, marketingPointsAsk, marketingPointsHoles,
} from "@payroll/contract/holding";
import type { MarketingPorts } from "../ports";
import { marketingGateSeen } from "./gate-seen";
import {
  marketingTalkHeldAlarm, marketingTalksHeldTold,
} from "./talks-held";
import { marketingStoreTalks } from "./talks-n";
import { marketingTalkWoken } from "./talks-wake";

const GATE = ["reader-panel", "arabic-approve"];
/** A talk this long without a move has no run working on it. */
export const MARKETING_GATE_TALK_LEFT_MS = 30 * 60_000;

/** Held by silence: the silent side is asked first, not the manager. Its
 * words are one turn of the talk; nothing else follows from them here. */
async function askSide(t: MarketingTalk, who: string,
  seats: MarketingTalkSeats, now: string): Promise<MarketingTalk> {
  if (!seats.word) throw new Error(`no seat can ask ${who}`);
  const got = await marketingHolding(marketingPointsAsk("receipt",
    marketingTalkSentWhy(t, who)), () => seats.word!(who, t));
  const words = got.words;
  if (!marketingSpoken(words)) return marketingTalkUnheard(t, who, now);
  // a word that lacks a point is sent back, and asked at the next wake
  const lacks = marketingPointsHoles("receipt", got);
  if (lacks.length) {
    return marketingTalkSentBack(t, who, lacks, now, words);
  }
  if (who === t.to) {
    return marketingTalkPointed(marketingTalkMended(t, words, now), who, got);
  }
  const move = (got.confirmed ? marketingTalkConfirm : marketingTalkAgain)(
    t, t.asker, words, now);
  // a move the talk will not take is noted, so the asking is counted
  return move.ok ? marketingTalkPointed(move.talk, who, got)
    : marketingTalkUnheard(t, who, now);
}

/** The silent side asked once, its call on file before it. */
async function calledSide(t: MarketingTalk, who: MarketingTalk["asker"],
  seats: MarketingTalkSeats, now: string,
  put: (t: MarketingTalk) => void | Promise<void>) {
  if (marketingTalkNotYet(t, who, now)) return;
  const called = marketingTalkCalled(t, who, "yes", now);
  await put(called);
  try {
    const got = await askSide(called, who, seats, now);
    await put(marketingTalkCallEnded(got, who, got.turns.slice(t.turns.length)
      .some((x) => x.kind !== "event") ? "answered" : "silent"));
  } catch (e) {
    await put(marketingTalkCallEnded(called, who, "failed"));
    throw e;
  }
}

/** Whose word is owed before the manager may be called: the seat just
 * woken, or the reader after a woken writer answered. */
function owedSide(t: MarketingTalk, woke: boolean) {
  if (t.ruler !== undefined) return undefined;
  if (woke) return t.turns.at(-1)!.by;
  const calls = marketingTalkCalls(t);
  const quiet = (c: (typeof calls)[number]) => c.end !== "answered";
  if (t.state === "answered") {
    return t.turns.some((x) => x.reasked) || calls.some(quiet)
      ? t.asker : undefined;
  }
  // the writer that gave nothing is asked itself, not gone over
  const last = calls.at(-1);
  return last && quiet(last) && last.by === t.to ? t.to : undefined;
}

/** Due at its slot where silence holds it; else when left long enough. */
function left(t: MarketingTalk, now: string): boolean {
  const slot = marketingTalkWakeAt(t);
  return slot !== undefined ? Date.parse(slot) <= Date.parse(now)
    : Date.parse(now) - Date.parse(t.turns.at(-1)!.at)
      >= MARKETING_GATE_TALK_LEFT_MS;
}

/** `t` taken up by its manager, who may say nothing: it then waits. */
async function up(t: MarketingTalk, seats: MarketingTalkSeats, now: string,
  shelf: MarketingTalkShelf) {
  let last = t;
  try {
    await shelf.put(await marketingTalkUp(t, seats, () => now,
      async (x) => { await shelf.put(last = x); }));
  } catch (e) {
    await shelf.put(heldForRuler<MarketingTalk>({ marketingTalkCalls,
      marketingTalkMute, marketingTalkNotYet, marketingTalkSilenced },
    last, now, e, t));
  }
}

/** How many were finished. One that fails is asked again next time. */
export async function marketingGateTalksTakeUp(
  store: MarketingPorts["store"],
  client: string, seats: MarketingTalkSeats, now: string,
  under: <T>(t: MarketingTalk, work: () => Promise<T>) => Promise<T>
  = (_, work) => work()): Promise<number> {
  const l = await store.list(client, "consult", (c) =>
    GATE.includes(c.channel as string)
    && (c.state !== "confirmed" || marketingTalkDue(c as MarketingTalk))
    && left(c as MarketingTalk, now));
  if (!l.ok) throw new Error(l.message);
  const shelf = marketingStoreTalks(store, client, {},
    () => new Date(now));
  let done = 0, failed = "";
  for (const { record } of l.records) {
    // each talk is taken up in the job of its own piece
    const takeUp = async () => {
      const held = await shelf.get(record.id);
      if (held === undefined) return false;
      const t = await marketingTalkWoken(store, client, held, now);
      if (t !== held) await shelf.put(t);
      // ruled already: only the writer can act, with a new version
      if (!marketingTalkDue(t)) {
        // a panel talk is named for its action: `panel:<action>:<reader>`
        const [kind, action] = record.id.split(":");
        const shown = seats.seen || kind !== "panel" || !action ? seats
          : { ...seats,
            seen: () => marketingGateSeen(store, client, action) };
        const who = owedSide(t, t !== held);
        // a disagreement goes to the manager in one go: each call there
        // is the next step, not the same asking again
        if (who !== undefined) {
          await calledSide(t, who as MarketingTalk["asker"], shown, now,
            shelf.put);
        } else {
          // each seat is asked where due: no other limit is kept
          await up(marketingTalkForced(t), shown, now, shelf);
        }
        done += 1;
      }
      return true;
    };
    try {
      if (!await under(record as MarketingTalk, takeUp)) continue;
    } catch (x) {
      failed = `${record.id}: ${String(x)}`;
    }
    // unread here too: the other talks are still finished
    let after: MarketingTalk | undefined;
    try { after = await shelf.get(record.id); } catch (x) {
      failed = `${record.id}: ${String(x)}`;
    }
    // no run is left to send the text back: the account manager hears
    if (after && marketingTalkDue(after)) {
      await marketingTalkHeldAlarm(store, client, after,
        `release gate: ${after.to} owes the change the ruling asked`, now,
        undefined, "act-owed");
    } else if (after) {
      await marketingTalksHeldTold(store, client, [after], "release gate",
        now);
    }
  }
  if (failed) throw new Error(`a gate talk was not finished: ${failed}`);
  return done;
}
