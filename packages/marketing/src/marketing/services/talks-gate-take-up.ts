// The release gate's talks that a stopped run or a failed ruling left
// open: after a while with no move, each goes up, is ruled and both
// sides say they have it, so none holds a client's delivery for good.
import {
  marketingTalkActed, marketingTalkDue, marketingTalkForced,
  marketingTalkUp, type MarketingTalk, type MarketingTalkSeats,
} from "@payroll/engine/marketing";
import type { MarketingStore } from "../ports";
import { marketingTalksHeldTold } from "./talks-held";
import { marketingStoreTalks } from "./talks-n";

const GATE = ["reader-panel", "arabic-approve"];
/** A talk this long without a move has no run working on it. */
export const MARKETING_GATE_TALK_LEFT_MS = 30 * 60_000;

/** No run is left to redo the line, so the act on a ruling that does not
 * stand is that the held text stays out. It is filed, never spoken. */
function heldOut(t: MarketingTalk, now: string): MarketingTalk {
  if (!marketingTalkDue(t)) return t;
  const m = marketingTalkActed(t,
    { event: "the held text stays out of what goes out" }, now);
  if (!m.ok) throw new Error(m.why);
  return m.talk;
}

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
  const shelf = marketingStoreTalks(store, client);
  let done = 0, failed = "";
  for (const { record } of l.records) {
    try {
      const t = await shelf.get(record.id);
      if (t === undefined) continue;
      await shelf.put(heldOut(await marketingTalkUp(marketingTalkForced(t),
        seats, () => now, shelf.put), now));
      done += 1;
    } catch (x) {
      failed = `${record.id}: ${String(x)}`;
    }
    const after = await shelf.get(record.id);
    if (after) {
      await marketingTalksHeldTold(store, client, [after], "release gate",
        now);
    }
  }
  if (failed) throw new Error(`a gate talk was not finished: ${failed}`);
  return done;
}
