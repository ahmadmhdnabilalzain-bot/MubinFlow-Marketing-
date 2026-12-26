// The one reader of due talks (LEDGER 5dp): the host timer calls it. A
// talk held by silence is due at its own time; then ONE seat is asked
// once. It makes nothing and pays for nothing, and no count ends a talk.
import type { MarketingTalk } from "@payroll/engine/marketing";
import type { MarketingStore } from "../ports/store";

/** The shared wake rule (the engine's talk-wake.ts, once joined). */
export type MarketingTalkWakeRule = {
  wakeAt(t: MarketingTalk): string | undefined;
  wake(t: MarketingTalk, at: string):
    { talk: MarketingTalk; who: string | undefined };
};

/** How one channel asks one seat, once. */
export type MarketingTalkAsker =
  (client: string, t: MarketingTalk, who: string) => Promise<void>;

export type MarketingTalkAskers =
  Partial<Record<MarketingTalk["channel"], MarketingTalkAsker>>;

export type MarketingTalkWoken = { id: string; who: string };

const isDue = (due: string | undefined, at: string) =>
  due !== undefined && Date.parse(due) <= Date.parse(at);

/** Asks every due talk of `client` once. The wake is stored before the
 * seat is asked, so a second pass or a stopped run asks nobody twice. A
 * channel with no asker is left untouched and named in `unasked`. */
export async function marketingTalksWake(store: MarketingStore,
  client: string, at: string, rule: MarketingTalkWakeRule,
  askers: MarketingTalkAskers) {
  const woken: MarketingTalkWoken[] = [], unasked: string[] = [];
  const failed: { id: string; why: string }[] = [];
  const l = await store.list(client, "consult",
    (c) => isDue(rule.wakeAt(c), at));
  if (!l.ok) throw new Error(`the talks could not be read: ${l.message}`);
  for (const { record, version } of l.records) {
    const ask = askers[record.channel];
    if (!ask) {
      unasked.push(record.id);
      continue;
    }
    const { talk, who } = rule.wake(record, at);
    if (who === undefined) continue;
    const w = await store.replace(client, "consult", talk, version);
    // moved since it was read: the next pass reads it as it now is
    if (!w.ok) continue;
    try {
      await ask(client, talk, who);
      woken.push({ id: talk.id, who });
    } catch (e) {
      failed.push({ id: talk.id, why: String(e) });
    }
  }
  return { woken, unasked, failed };
}
