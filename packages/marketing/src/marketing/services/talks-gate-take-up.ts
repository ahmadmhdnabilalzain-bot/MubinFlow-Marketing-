// The release gate's talks that a stopped run or a failed ruling left
// open: after a while with no move, each goes up, is ruled and both
// sides say they have it, so none holds a client's delivery for good.
import {
  marketingTalkDue, marketingTalkForced, marketingTalkUp,
  type MarketingTalk, type MarketingTalkSeats,
} from "@payroll/engine/marketing";
import type { MarketingStore } from "../ports";
import {
  marketingTalkHeldAlarm, marketingTalksHeldTold,
} from "./talks-held";
import { marketingStoreTalks } from "./talks-n";

const GATE = ["reader-panel", "arabic-approve"];
/** A talk this long without a move has no run working on it. */
export const MARKETING_GATE_TALK_LEFT_MS = 30 * 60_000;

/** How many were finished. One that fails is asked again next time. */
export async function marketingGateTalksTakeUp(store: MarketingStore,
  client: string, seats: MarketingTalkSeats, now: string):
  Promise<number> {
  const l = await store.list(client, "consult", (c) =>
    GATE.includes(c.channel as string)
    && (c.state !== "confirmed" || marketingTalkDue(c as MarketingTalk))
    && Date.parse(now)
      - Date.parse(c.turns.at(-1)!.at) >= MARKETING_GATE_TALK_LEFT_MS);
  if (!l.ok) throw new Error(l.message);
  const shelf = marketingStoreTalks(store, client, {},
    () => new Date(now));
  let done = 0, failed = "";
  for (const { record } of l.records) {
    try {
      const t = await shelf.get(record.id);
      if (t === undefined) continue;
      // ruled already: only the writer can act, with a new version
      if (!marketingTalkDue(t)) {
        await shelf.put(await marketingTalkUp(marketingTalkForced(t), seats,
          () => now, shelf.put));
        done += 1;
      }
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
        `release gate: ${after.to} owes the change the ruling asked`, now);
    } else if (after) {
      await marketingTalksHeldTold(store, client, [after], "release gate",
        now);
    }
  }
  if (failed) throw new Error(`a gate talk was not finished: ${failed}`);
  return done;
}
