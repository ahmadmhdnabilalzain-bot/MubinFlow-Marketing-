// The team queue's talks (the one rule, engine talks.ts): the seat whose
// matter it is opened it, the senior seat that decided answered it, and
// only the raiser's own words confirm it. Kept with the client's other
// talks, so delivery is held while one is open. A move that fails leaves
// the talk as it stood, and the next turn takes it up again.
import {
  marketingTalkAgain, marketingTalkAnswer, marketingTalkConfirm,
  marketingTalkOpen, marketingTalkRule, marketingTalkRuled,
  marketingTalkWaits,
  type MarketingTalk, type MarketingTalkMove,
} from "@payroll/engine/marketing";
import { marketingOk, type MarketingStore } from "../ports";
import { marketingKeyedId } from "./common";

/** What the seats say; null when a seat gave nothing to act on. */
export type MarketingTeamSeats = {
  /** The senior seat answers again, or the ruler rules. */
  decide(t: MarketingTalk, seat: string): Promise<string | null>;
  confirm(t: MarketingTalk, seat: string):
    Promise<{ settled: boolean; words: string } | null>;
};

const clip = (s: string, n = 600) => s.length > n ? s.slice(0, n) : s;

export const marketingTeamTalkId = (client: string, key: string,
  filed: string): string =>
  marketingKeyedId("consult", client, "team", key, filed);

/** A decided matter as a talk: made once for one filing. */
export async function marketingTeamTalkOpen(store: MarketingStore, i: {
  client: string; key: string; filed: string; raiser: string;
  decider: string; matter: string; decision: string; now: string }):
  Promise<boolean> {
  const id = marketingTeamTalkId(i.client, i.key, i.filed);
  const t = marketingTalkOpen({ id, client: i.client,
    channel: "team-queue", opener: i.raiser, to: i.decider,
    question: clip(i.matter, 400), answered: clip(i.decision) }, i.now);
  const r = await store.transaction(i.client, async (tx) => {
    const had = await tx.get(i.client, "consult", id);
    if (had.ok) return marketingOk({});
    const w = await tx.create(i.client, "consult", t);
    return w.ok ? marketingOk({}) : w;
  });
  return r.ok;
}

/** The next move of `t`, or null when the seat gave nothing. */
async function moveOf(t: MarketingTalk, seats: MarketingTeamSeats,
  now: string): Promise<MarketingTalkMove | null> {
  const who = marketingTalkWaits(t)[0]!;
  if (t.state === "open" && t.ruler === undefined) {
    const said = await seats.decide(t, who);
    return said === null ? null
      : marketingTalkAnswer(t, who, clip(said), now);
  }
  if (who === t.ruler && !marketingTalkRuled(t)) {
    const said = await seats.decide(t, who);
    return said === null ? null
      : marketingTalkRule(t, who, clip(said), now);
  }
  const c = await seats.confirm(t, who);
  if (c === null) return null;
  // after a ruling neither side can refuse it
  return c.settled || t.ruler !== undefined
    ? marketingTalkConfirm(t, who, clip(c.words), now)
    : marketingTalkAgain(t, who, clip(c.words), now);
}

/** The open talks of the team queue for a client, moved as far as the
 * seats will go; each move is stored before the next is asked. */
export async function marketingTeamTalkRun(store: MarketingStore,
  client: string, seats: MarketingTeamSeats, now: string):
  Promise<MarketingTalk[]> {
  const l = await store.list(client, "consult", (c) =>
    c.channel === "team-queue" && c.state !== "confirmed");
  if (!l.ok) throw new Error(`the talks could not be read: ${l.message}`);
  const out: MarketingTalk[] = [];
  for (const got of l.records) {
    let t: MarketingTalk = got.record;
    let version = got.version;
    while (marketingTalkWaits(t).length > 0) {
      const m = await moveOf(t, seats, now);
      if (m === null) break;
      if (!m.ok) throw new Error(`talk ${t.id}: ${m.why}`);
      const w = await store.replace(client, "consult", m.talk, version);
      if (!w.ok) break;
      t = m.talk;
      version = w.version;
    }
    out.push(t);
  }
  return out;
}
