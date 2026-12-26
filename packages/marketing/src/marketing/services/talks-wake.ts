// The one reader of due talks (LEDGER 5dp): the host timer calls it. A
// talk held by silence is due at its own time; then ONE seat is asked
// once. It makes nothing and pays for nothing, and no count ends a talk.
import {
  marketingTalkWake, marketingTalkWakeAt, type MarketingTalk,
} from "@payroll/engine/marketing";
import type { MarketingStore } from "../ports/store";
import { marketingHeldAlarm } from "./talks-held";
import { marketingToldCut } from "./told-cut";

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

const SILENT = "silent talk ";

/** One alarm a talk to the Operations Manager, on its first re-asking.
 * The talk such an alarm later becomes raises none of its own. */
async function alarmed(store: MarketingStore, client: string,
  t: MarketingTalk, who: string, at: string): Promise<void> {
  if (t.question.startsWith(`talk-held/${SILENT}`)) return;
  const subject = marketingToldCut(`${SILENT}${t.id}`, 80);
  if (!await marketingHeldAlarm(store, client, subject, subject,
    `talk ${t.id} (${t.channel}): ${who} said nothing and is asked again`,
    at, undefined, "operations-manager")) {
    throw new Error(`talk ${t.id}: no alarm could be raised`);
  }
}

/** For a channel whose own step asks its talks: the talk woken where it
 * is due, else as it is. The caller stores it before asking. */
export async function marketingTalkWoken(store: MarketingStore,
  client: string, t: MarketingTalk, at: string): Promise<MarketingTalk> {
  if (!isDue(t, at)) return t;
  const { talk, who } = marketingTalkWake(t, at);
  if (who === undefined) return t;
  await alarmed(store, client, talk, who, at);
  return talk;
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
    const { talk, who } = marketingTalkWake(record, at);
    if (who === undefined) continue;
    const w = await store.replace(client, "consult", talk, version);
    // moved since it was read: the next pass reads it as it now is
    if (!w.ok) continue;
    try {
      await alarmed(store, client, talk, who, at);
      await ask(client, talk, who);
      woken.push({ id: talk.id, who });
    } catch (e) {
      failed.push({ id: talk.id, why: String(e) });
    }
  }
  return { woken, unasked, failed };
}
