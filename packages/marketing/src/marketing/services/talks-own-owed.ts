// A ruled work whose redo is the channel's own code's to do waits on
// that code's trigger. One not done within a day is told once, so it is
// never held in silence.
import {
  marketingTalkAct, marketingTalkDue, marketingTalkFiled,
} from "@payroll/engine/marketing";
import type { MarketingStore } from "../ports";
import { marketingHeldAlarm, marketingTalkActSubject } from "./talks-held";
import { marketingKeptAll } from "./talks-read";

export const MARKETING_OWN_OWED_MS = 24 * 3_600_000;

export async function marketingOwnOwedTold(store: MarketingStore,
  client: string, at: string): Promise<void> {
  const l = await marketingKeptAll(store, client, "consult", (c) =>
    marketingTalkDue(c) && !marketingTalkFiled(c)
    && marketingTalkAct(c.channel) === "own");
  // unread: the walk's own row for a failing read tells it
  if (l.is === "unread") return;
  for (const { record: t } of l.records) {
    const ruled = t.turns.filter((x) => x.kind === "ruling").at(-1)!.at;
    if (Date.parse(at) - Date.parse(ruled) < MARKETING_OWN_OWED_MS) continue;
    const subject = marketingTalkActSubject(t);
    if (!await marketingHeldAlarm(store, client, { talk: t, subject },
      subject, `talk ${t.id}: ${t.to} has not redone the work that was `
      + "ruled against; the order is held", at, undefined, "account-manager",
      "act-owed")) {
      throw new Error(`nobody was told of the ruled work on talk ${t.id}`);
    }
  }
}
