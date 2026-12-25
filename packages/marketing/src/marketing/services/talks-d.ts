// The team queue's talks (the one rule, engine talks.ts): the seat whose
// matter it is opened it, the senior seat that decided answered it, and
// only the raiser's own words confirm it. Kept with the client's other
// talks, so delivery is held while one is open. A seat that gives nothing
// is asked again at the next turn; one that still cannot be asked is
// decided for by the manager above it, and nothing is written in its name.
import {
  marketingTalkAgain, marketingTalkAnswer, marketingTalkConfirm,
  marketingTalkOpen, marketingTalkRule, marketingTalkRuled,
  marketingTalkWaits,
  type MarketingTalk, type MarketingTalkMove,
} from "@payroll/engine/marketing";
import {
  MARKETING_TALK_ROUNDS, marketingSeatsAbove,
} from "@payroll/contract";
import { marketingOk, type MarketingStore } from "../ports";
import { marketingKeyedId } from "./common";

/** What the seats say; null when a seat gave nothing to act on. */
export type MarketingTeamSeats = {
  /** The senior seat answers again, or the ruler rules. */
  decide(t: MarketingTalk, seat: string): Promise<string | null>;
  confirm(t: MarketingTalk, seat: string):
    Promise<{ settled: boolean; words: string } | null>;
};

/** The seat answered but what it decided could not be done: no fault of
 * the seat's, so it is not counted and the next turn tries again. */
export class MarketingTeamActFailed extends Error {}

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

/** The next move of `t` by `who`; null when the seat gave nothing or
 * could not be asked, "undone" when its decision failed to be done. */
async function moveOf(t: MarketingTalk, who: MarketingTalk["asker"],
  seats: MarketingTeamSeats, now: string):
  Promise<MarketingTalkMove | "undone" | null> {
  try {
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
  } catch (x) {
    console.error(`talk ${t.id}: ${who} was not moved: ${String(x)}`);
    return x instanceof MarketingTeamActFailed ? "undone" : null;
  }
}

/** `who` gave nothing: counted, and after the last round the manager
 * above that seat decides in its place. At the top nobody is above, so
 * the talk stays open. */
function missed(t: MarketingTalk, who: MarketingTalk["asker"]):
  MarketingTalk {
  const { missed: had, ...rest } = t;
  const n = (had ?? 0) + 1;
  const above = marketingSeatsAbove(who)[0] as typeof who | undefined;
  if (n < MARKETING_TALK_ROUNDS || above === undefined) {
    return { ...t, missed: n };
  }
  if (who === t.ruler && !marketingTalkRuled(t)) {
    return { ...rest, ruler: above };
  }
  const unable = [...t.unable ?? [], who];
  return marketingTalkRuled(t) ? { ...rest, unable }
    : { ...rest, unable, state: "open", ruler: above };
}

/** Whose turn it is among those that can speak; a talk that waits only
 * for seats that cannot has been decided above them, and ends. */
function turnOf(t: MarketingTalk):
  { who?: MarketingTalk["asker"]; ended?: MarketingTalk } {
  const waits = marketingTalkWaits(t);
  const who = waits.find((a) => !marketingTalkRuled(t)
    || !t.unable?.includes(a));
  if (who !== undefined) return { who };
  return waits.length === 0 ? {}
    : { ended: { ...t, state: "confirmed" } };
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
    const keep = async (next: MarketingTalk) => {
      const w = await store.replace(client, "consult", next, version);
      if (w.ok) [t, version] = [next, w.version];
      return w.ok;
    };
    for (;;) {
      const { who, ended } = turnOf(t);
      if (ended) await keep(ended);
      if (who === undefined) break;
      const m = await moveOf(t, who, seats, now);
      if (m === "undone") break;
      if (m === null) {
        const next = missed(t, who);
        // gone up: the manager above is asked in this same turn
        const up = next.ruler !== t.ruler || next.unable !== t.unable;
        if (!await keep(next) || !up) break;
        continue;
      }
      if (!m.ok) throw new Error(`talk ${t.id}: ${m.why}`);
      const { missed: _, ...moved } = m.talk;
      if (!await keep(moved)) break;
    }
    out.push(t);
  }
  return out;
}
