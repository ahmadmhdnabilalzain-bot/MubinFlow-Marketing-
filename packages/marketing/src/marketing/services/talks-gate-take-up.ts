// The release gate's talks that a stopped run or a failed ruling left
// open: after a while with no move, each goes up, is ruled and both
// sides say they have it, so none holds a client's delivery for good.
import {
  marketingTalkDue, marketingTalkWakeAt, marketingTalkForced, marketingTalkUp,
  type MarketingTalk, type MarketingTalkSeats,
} from "@payroll/engine/marketing";
import type { MarketingStore } from "../ports";
import {
  marketingTalkHeldAlarm, marketingTalksHeldTold,
} from "./talks-held";
import { marketingStoreTalks } from "./talks-n";
import { marketingTalkWoken } from "./talks-wake";

const GATE = ["reader-panel", "arabic-approve"];
/** A talk this long without a move has no run working on it. */
export const MARKETING_GATE_TALK_LEFT_MS = 30 * 60_000;

/** A wake is one asking: the walk stops before a second seat is called,
 * and what was said is kept, so a later pass goes on from it. */
class Asked extends Error {}

function once(seats: MarketingTalkSeats): MarketingTalkSeats {
  let called = false;
  const only = <T>(call: () => Promise<T>) => {
    if (called) throw new Asked("one asking a wake");
    called = true;
    return call();
  };
  return { ...seats, rule: (t) => only(() => seats.rule(t)),
    have: (who, t) => only(() => seats.have(who, t)) };
}

/** How many were finished. One that fails is asked again next time. */
export async function marketingGateTalksTakeUp(store: MarketingStore,
  client: string, seats: MarketingTalkSeats, now: string):
  Promise<number> {
  const l = await store.list(client, "consult", (c) =>
    GATE.includes(c.channel as string)
    && (c.state !== "confirmed" || marketingTalkDue(c as MarketingTalk))
    && (Date.parse(now)
      - Date.parse(c.turns.at(-1)!.at) >= MARKETING_GATE_TALK_LEFT_MS
      // held by silence: due at its own slot
      || Date.parse(marketingTalkWakeAt(c as MarketingTalk) ?? "")
        <= Date.parse(now)));
  if (!l.ok) throw new Error(l.message);
  const shelf = marketingStoreTalks(store, client);
  let done = 0, failed = "";
  for (const { record } of l.records) {
    try {
      const held = await shelf.get(record.id);
      if (held === undefined) continue;
      const t = await marketingTalkWoken(store, client, held, now);
      if (t !== held) await shelf.put(t);
      // ruled already: only the writer can act, with a new version
      if (!marketingTalkDue(t)) {
        await shelf.put(await marketingTalkUp(marketingTalkForced(t),
          t === held ? seats : once(seats), () => now, shelf.put));
        done += 1;
      }
    } catch (x) {
      if (!(x instanceof Asked)) failed = `${record.id}: ${String(x)}`;
    }
    const after = await shelf.get(record.id);
    // no run is left to send the text back: the account manager hears
    if (after && marketingTalkDue(after)) {
      await marketingTalkHeldAlarm(store, client, after,
        `release gate: ${after.to} owes the change the ruling asked`, now);
    } else if (after) {
      await marketingTalksHeldTold(store, client, [after], "release gate",
        now);
    }
  }
  if (failed) throw new Error(`a gate talk was not finished: ${failed}`);
  return done;
}
